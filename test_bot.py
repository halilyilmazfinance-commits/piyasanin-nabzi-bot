from bot import *
from monitor import parse
from dataclasses import replace
from unittest import TestCase
from unittest.mock import patch,Mock
from datetime import datetime,timezone

NOW=int(datetime(2026,12,15,12,tzinfo=timezone.utc).timestamp())
S=replace(next(examples()),demo=False,timestamp=NOW,source='BLS',url='https://www.bls.gov/test')
@patch.dict(os.environ,PN_LIVE='YES',PN_CHAT_ID='-123')
class Tests(TestCase):
    def setUp(self):
        self.db=sqlite3.connect(':memory:')
        self.group={'id':-123,'title':'Piyasanın Nabzı','type':'supergroup'}
    def test_group(self):
        call=Mock(return_value=dict(self.group,title='Diğer'))
        with self.assertRaises(ValueError):publish(S,self.db,NOW,call)
        self.assertEqual(call.call_count,1)
    def test_replay(self):
        call=Mock(side_effect=[self.group,{'message_id':1}])
        self.assertEqual(publish(S,self.db,NOW,call),'gönderildi')
        self.assertEqual(publish(S,self.db,NOW,call),'tekrar')
        self.assertEqual(call.call_count,2)
    def test_timeout(self):
        call=Mock(side_effect=[self.group,TimeoutError()])
        with self.assertRaises(TimeoutError):publish(S,self.db,NOW,call)
        self.assertEqual(publish(S,self.db,NOW,call),'tekrar')
    def test_reject(self):
        for changes in [dict(demo=True),dict(timestamp=NOW-5401),dict(timestamp=NOW+1),dict(estimate=''),dict(actual='2.8'),dict(previous='hata'),dict(url='https://www.bls.gov.bad.org/'),dict(period='2010-01')]:
            with self.subTest(changes=changes), self.assertRaises(ValueError):check(replace(S,**changes),NOW)
    def test_direction(self):
        self.assertIn('⬆️ XAUUSD',caption(S))
        self.assertIn('⬇️ XAUUSD',caption(replace(S,actual='3.1')))
        self.assertNotIn('BTC',caption(S))
    def test_closed(self):
        os.environ['PN_LIVE']='NO'
        with self.assertRaises(ValueError):publish(S,self.db,NOW,Mock())
    def test_render(self):
        for s in examples():
            for v in range(5):
                for case in (s,replace(s,actual=s.estimate,estimate=s.actual)):
                    self.assertEqual(render(case,v).size,(1080,1350))
    def test_feed(self):
        xml=b'<rss><item><title>Federal Reserve news</title><pubDate>Tue, 15 Dec 2026 11:55:00 GMT</pubDate><link>https://www.federalreserve.gov/press</link></item></rss>'
        self.assertEqual(len(list(parse(xml,'Fed',NOW))),1)
        self.assertFalse(list(parse(xml,'Fed',NOW+7200)))

class AutomationTests(TestCase):
    def test_two_sources(self):
        from service import verify
        a=('BLS','US CPI 2.5%',S.url,NOW)
        b=('AA','ABD TÜFE %2,5 beklenti %2,8 önceki %2,9','https://www.aa.com.tr/test',NOW)
        r=vars(S).copy()
        self.assertEqual(verify((a,b),r,NOW),S)
        r['actual']='3.6'
        with self.assertRaises(ValueError):verify((a,b),r,NOW)
        with self.assertRaises(ValueError):verify((a,a),r,NOW)
    @patch.dict(os.environ,PN_LIVE='YES',PN_CHAT_ID='-123',PN_POLLS='YES')
    def test_poll(self):
        from service import poll
        db=sqlite3.connect(':memory:')
        call=Mock(return_value=dict(id=-123,title='Piyasanın Nabzı',type='group'))
        for i in range(2):poll(db,NOW-9000,call)
        self.assertEqual(sum(c.args[0]=='sendPoll' for c in call.call_args_list),1)

@patch.dict(os.environ,PN_LIVE='YES',PN_CHAT_ID='@example_feed')
class DestinationTests(TestCase):
    def test_address(self):
        db=sqlite3.connect(':memory:')
        chat=dict(id=-456,username='Example_Feed',type='supergroup')
        call=Mock(side_effect=[chat,{'message_id':2}])
        publish(S,db,NOW,call)
        self.assertEqual(call.call_args.args[1]['chat_id'],'-456')
        from bot import resolve_group
        for change in [dict(id=-123),dict(username='other'),dict(type='channel')]:
            with self.assertRaises(ValueError):
                resolve_group(db,Mock(return_value=dict(chat,**change)))
    def test_poll_address(self):
        from service import poll
        with patch.dict(os.environ,PN_POLLS='YES'):
            call=Mock(return_value=dict(id=-456,username='example_feed',type='supergroup'))
            poll(sqlite3.connect(':memory:'),NOW-9000,call)
            self.assertEqual(call.call_args.args[1]['chat_id'],'-456')
