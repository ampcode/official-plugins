# Dashboard pages

The reader checks whether things are fine and where to look if not. Start from `examples/dashboard.html`.

- The heading answers "are we fine?" with the number that decides it, and changes with the filter.
- Give every number that matters something to compare it with: a target, its normal range, or the same days of the last period. A row of number tiles without that says nothing.
- Follow the heading with the chart that proves it, with the target drawn in. When the question is how far off things are, plot the difference itself. Use two small charts when "fine" has two measures with different units. Then show the breakdown that says where to look.
- Put things the reader compares next to each other, not behind tabs or a dropdown.
- Use the same kind of chart for the same kind of question, even if that makes several alike. For one measure against a target, draw a bar from zero with a short line across it at the target, not a gauge.
- For waiting times, show the slow end as well as the middle ("half within 2 hours, 1 in 20 over a day"). An average hides it.
- Make only the exceptions stand out. Blur a screenshot: the eye should land on the heading, then on what is wrong.
- Derive headline, charts and rows from the same filtered data. Say so when a filter matches nothing. Missing data is shown as missing, not as zero or as fine.
- Give units, period, source and when the data was last updated. Start bars at zero and label series directly.
- When the page will be refreshed, keep all data in one block at the top of the script and compute every sentence from it. Test the headline with good numbers as well as bad ones.
