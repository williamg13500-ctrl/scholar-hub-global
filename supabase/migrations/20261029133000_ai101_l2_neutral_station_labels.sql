-- ai101-l2: neutral synthetic station labels in the comprehension worked example. Guarded: reruns are no-ops.
UPDATE public.lessons SET content = replace(content, $q$```python
rows = [("Lagos-01", "21.5"), ("Kano-02", ""), ("Jos-03", "19.0")]
clean = {station: float(value) for station, value in rows if value}
# {'Lagos-01': 21.5, 'Jos-03': 19.0}
```$q$, $q$```python
# Synthetic teaching example: made-up readings, not real observations.
rows = [("Station A", "21.5"), ("Station B", ""), ("Station C", "19.0")]
clean = {station: float(value) for station, value in rows if value}
# {'Station A': 21.5, 'Station C': 19.0}
```$q$) WHERE slug = 'ai101-l2' AND strpos(content, $q$```python
rows = [("Lagos-01", "21.5"), ("Kano-02", ""), ("Jos-03", "19.0")]
clean = {station: float(value) for station, value in rows if value}
# {'Lagos-01': 21.5, 'Jos-03': 19.0}
```$q$) > 0;
