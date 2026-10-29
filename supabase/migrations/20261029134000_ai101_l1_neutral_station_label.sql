-- ai101-l1: neutral example identifier in the "See it" snippet. Guarded: reruns are no-ops.
UPDATE public.lessons SET content = replace(content, $q$station     = "Lagos-01"  # str$q$, $q$station     = "Station A" # str$q$) WHERE slug = 'ai101-l1' AND strpos(content, $q$station     = "Lagos-01"  # str$q$) > 0;
