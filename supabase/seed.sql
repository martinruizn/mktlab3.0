-- Workshop seed: fictional Yes/No markets (fake money only)

insert into public.markets (title, description, status, close_date)
values
  (
    'Will the workshop demo ship on time?',
    'Resolves Yes if the live MarketLab demo is running before the final session block ends.',
    'open',
    now() + interval '14 days'
  ),
  (
    'Will it rain in Quito this weekend?',
    'Based on the official forecast at close. Yes if measurable rain is recorded at the city center station.',
    'open',
    now() + interval '3 days'
  ),
  (
    'Will the home team win the season opener?',
    'Yes if the home club wins in regulation or overtime. Draws resolve No.',
    'closed',
    now() - interval '2 days'
  ),
  (
    'Did the product launch hit 1,000 signups in week one?',
    'Settled from public signup counter at midnight UTC on day seven.',
    'settled',
    now() - interval '30 days'
  ),
  (
    'Will AI pass the trivia night championship?',
    'Yes if the AI-assisted team finishes first in the workshop trivia bracket.',
    'open',
    now() + interval '7 days'
  );
