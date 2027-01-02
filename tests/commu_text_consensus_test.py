import unittest,sys
sys.path.insert(0,'scripts')
from commu_text_consensus import decision
class TestConsensus(unittest.TestCase):
 def sample(self):
  return {'existing':'はい。\nいいえ。','rapid':[[{'text':'はい。','confidence':.98}]*2,[{'text':'いいえ。','confidence':.98}]*2],'tess':{'adaptive':'はい。\nいいえ。','gray':'はい。'},'part':1,'sample':1}
 def test_agree(self):self.assertIsNotNone(decision(self.sample()))
 def test_missing_line(self):
  x=self.sample();x['tess']={'gray':'はい。'};self.assertIsNone(decision(x))
 def test_variant_diff(self):
  x=self.sample();x['rapid'][0]=[{'text':'はい。','confidence':.99},{'text':'はぃ。','confidence':.99}];self.assertIsNone(decision(x))
 def test_long_punctuation(self):
  x=self.sample();x['existing']='はい…………';self.assertIsNone(decision(x))
if __name__=='__main__':unittest.main()
