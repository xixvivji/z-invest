-- 투자 성향 테스트 초기 데이터 삽입 SQL

-- 1. 질문(Question) 데이터 삽입
-- axis: risk(위험선호), longTerm(장기투자), tech(기술친화), dividend(배당선호), social(사회공헌), market(시장민감)
INSERT INTO investment_question (id, axis, content, sequence) VALUES 
(1, 'risk', '급격한 시장 변동이 있을 때,\n당신의 반응은?', 1),
(2, 'longTerm', '주식 투자 시 선호하는\n보유 기간은?', 2),
(3, 'tech', '새로운 IT 기술이 출시되면\n어떤 생각이 드나요?', 3),
(4, 'dividend', '투자의 주된 목적은\n무엇인가요?', 4),
(5, 'social', '투자할 기업을 고를 때\nESG(사회적 가치)는?', 5),
(6, 'market', '매일 뉴스나 지표를\n얼마나 확인하시나요?', 6);

-- 2. 선택지(Option) 데이터 삽입
-- 위험선호 (Question 1)
INSERT INTO investment_option (question_id, title, description, score, tone, icon) VALUES 
(1, '오히려 좋아!', '저가 매수 기회다', 0.9, 'blue', 'trend'),
(1, '불안해서 잠이 안 와요...', '일단 매도!', 0.2, 'red', 'drop');

-- 장기투자 (Question 2)
INSERT INTO investment_option (question_id, title, description, score, tone, icon) VALUES 
(2, '최소 3년 이상', '기업의 성장을 믿어요', 0.9, 'blue', 'clock'),
(2, '빠른 수익 실현', '수익나면 바로 팔아요', 0.3, 'red', 'trend');

-- 기술친화 (Question 3)
INSERT INTO investment_option (question_id, title, description, score, tone, icon) VALUES 
(3, '무조건 써봐야지!', '세상을 바꿀 기술이다', 0.9, 'blue', 'tech'),
(3, '아직은 시기상조', '검증된 게 안전해', 0.3, 'red', 'drop');

-- 배당선호 (Question 4)
INSERT INTO investment_option (question_id, title, description, score, tone, icon) VALUES 
(4, '꼬박꼬박 배당금', '현금흐름이 중요해', 0.9, 'blue', 'money'),
(4, '압도적인 시세차익', '성장주가 최고야', 0.3, 'red', 'trend');

-- 사회공헌 (Question 5)
INSERT INTO investment_option (question_id, title, description, score, tone, icon) VALUES 
(5, '매우 중요해', '착한 기업이 멀리 간다', 0.9, 'blue', 'leaf'),
(5, '수익이 최우선', '돈 잘 버는 게 최고', 0.2, 'red', 'money');

-- 시장민감 (Question 6)
INSERT INTO investment_option (question_id, title, description, score, tone, icon) VALUES 
(6, '실시간으로 체크', '시장에 민감하게 대응', 0.9, 'blue', 'trend'),
(6, '가끔 생각날 때', '그냥 묻어두는 편', 0.3, 'red', 'clock');
