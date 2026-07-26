SELECT
  COUNT(DISTINCT CASE WHEN name = 'visited' THEN session_hash END) AS users,
  COUNT(DISTINCT CASE WHEN name = 'filtered' THEN session_hash END) AS filtered,
  COUNT(DISTINCT CASE WHEN name = 'shortlisted' THEN session_hash END) AS shortlisted,
  COUNT(DISTINCT CASE WHEN name = 'opened' THEN session_hash END) AS opened,
  COUNT(DISTINCT CASE WHEN name = 'returned' THEN session_hash END) AS returned,
  COUNT(DISTINCT CASE WHEN name = 'visited' AND occurred_on >= date('now', '-6 days') THEN session_hash END) AS users_7d,
  COUNT(DISTINCT CASE WHEN name = 'opened' AND occurred_on >= date('now', '-6 days') THEN session_hash END) AS opened_7d
FROM product_events;
