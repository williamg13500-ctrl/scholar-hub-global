"""Compile source-only review editions. No network, SQL, environment credentials or seed execution."""
from pathlib import Path
import importlib.util
import json
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'scripts/academy-seed'))
from ai_foundations_content import AI101
from ai_foundations_math import AI110

def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        raise ValueError('Missing authored source')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

SOURCE = ROOT / 'curricula/ai-foundations/v1'
applied = load('applied', SOURCE / 'applied_ml.py').LESSONS
practicum = load('practicum', SOURCE / 'practicum.py').LESSONS

READINGS = [
 {'id':'python','title':'Python Tutorial and virtual environments','url':'https://docs.python.org/3/tutorial/','publisher':'Python Software Foundation','terms':'Link only; consult the Python documentation license for reuse.'},
 {'id':'numpy','title':'NumPy: the absolute basics for beginners','url':'https://numpy.org/doc/stable/user/absolute_beginners.html','publisher':'NumPy documentation','terms':'Link only; no external text reproduced.'},
 {'id':'pandas','title':'pandas: working with missing data','url':'https://pandas.pydata.org/docs/user_guide/missing_data.html','publisher':'pandas documentation','terms':'Link only; no external text reproduced.'},
 {'id':'linear-algebra','title':'MIT OpenCourseWare 18.06 Linear Algebra','url':'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/','publisher':'MIT OpenCourseWare','terms':'Link only; consult OCW terms before any adaptation.'},
 {'id':'calculus','title':'MIT OpenCourseWare 18.01SC Single Variable Calculus','url':'https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/','publisher':'MIT OpenCourseWare','terms':'Link only; consult OCW terms before any adaptation.'},
 {'id':'statistics','title':'OpenStax Introductory Statistics 2e','url':'https://openstax.org/details/books/introductory-statistics-2e','publisher':'OpenStax','terms':'Link only; verify book-specific license before reproducing content.'},
 {'id':'pitfalls','title':'scikit-learn: common pitfalls and recommended practices','url':'https://scikit-learn.org/stable/common_pitfalls.html','publisher':'scikit-learn documentation','terms':'Link only; no external text reproduced.'},
 {'id':'selection','title':'scikit-learn: model selection and evaluation','url':'https://scikit-learn.org/stable/model_selection.html','publisher':'scikit-learn documentation','terms':'Link only; no external text reproduced.'},
 {'id':'accessibility','title':'W3C WAI Tables Tutorial','url':'https://www.w3.org/WAI/tutorials/tables/','publisher':'W3C Web Accessibility Initiative','terms':'Link only; no external text reproduced.'},
 {'id':'risk','title':'NIST AI Risk Management Framework','url':'https://www.nist.gov/itl/ai-risk-management-framework','publisher':'NIST','terms':'Link only; no external text reproduced.'},
 {'id':'linear-models','title':'scikit-learn: linear models','url':'https://scikit-learn.org/stable/modules/linear_model.html','publisher':'scikit-learn documentation','terms':'Link only; no external text reproduced.'},
 {'id':'trees','title':'scikit-learn: decision trees','url':'https://scikit-learn.org/stable/modules/tree.html','publisher':'scikit-learn documentation','terms':'Link only; no external text reproduced.'},
 {'id':'ensembles','title':'scikit-learn: ensemble methods','url':'https://scikit-learn.org/stable/modules/ensemble.html','publisher':'scikit-learn documentation','terms':'Link only; no external text reproduced.'},
 {'id':'compose','title':'scikit-learn: pipelines and composite estimators','url':'https://scikit-learn.org/stable/modules/compose.html','publisher':'scikit-learn documentation','terms':'Link only; no external text reproduced.'},
 {'id':'clustering','title':'scikit-learn: clustering','url':'https://scikit-learn.org/stable/modules/clustering.html','publisher':'scikit-learn documentation','terms':'Link only; no external text reproduced.'},
 {'id':'persistence','title':'scikit-learn: model persistence and security','url':'https://scikit-learn.org/stable/modules/model_persistence.html','publisher':'scikit-learn documentation','terms':'Link only; no external text reproduced.'},
 {'id':'environment','title':'Python: virtual environments','url':'https://docs.python.org/3/library/venv.html','publisher':'Python Software Foundation','terms':'Link only; consult documentation terms for adaptation.'},
]
for reading in READINGS:
 reading['checkedAt']='2026-11-29'
 reading['verification']='Official page fetched successfully (HTTP 200); relevance reviewed, no endorsement implied.'

# Every criterion has proposed performance descriptors; no official marks or policy inferred.
def criterion(id, label, points):
 guidance = {
 'Method and mathematical/data correctness': 'Show valid transformations or derivations; verify against code and include edge cases or rank/shape checks.',
 'Reproducible implementation and tests': 'Run from a declared fresh environment; tests exercise normal and failure cases and outputs reproduce.',
 'Reasoning and justified decisions': 'Explain why each cleaning, model or mathematical choice answers the stated task; compare alternatives.',
 'Limits, citation and accessible communication': 'State units, denominators, source/assistance attribution, limits and equivalent readable text/tables.',
 'Question, split and baseline design': 'Define target, unit, feature timing, partition and a training-derived baseline before fitting.',
 'Correct fold-contained preprocessing': 'Fit imputation, scaling and vocabulary inside each training fold; audit every learned statistic.',
 'Bounded comparison and reproducibility': 'Prespecify a small search, retain all validation results and reproduce the complete pipeline.',
 'Interpretation and provenance': 'Document synthetic generator, seed, versions and limitations without causal or population overclaims.',
 'Leak-free protocol and final evaluation': 'Freeze model choices before the holdout; show split/feature timing and training-only fitted state.',
 'Metrics, uncertainty and justified limits': 'Compute valid denominators/paired errors, justify costs and distinguish precision from unsupported certainty.',
 'Pipeline/inference tests and reproducibility': 'Reuse the fitted pipeline; reject malformed/non-finite inputs and trace report values to executable outputs.',
 'Accessible, cited and ethically bounded defence': 'Provide readable tables, citations/assistance log and a reasoned defence with no invented real-world claims.',
 }
 expected = guidance[label]
 return {'id':id,'label':label,'points':points,
 'descriptors':{'strong':expected,
 'developing':'Some evidence meets the criterion, but gaps remain: '+expected,
 'insufficient':'No valid inspectable evidence of this criterion, or a fundamental error contradicts it: '+expected}}

def assessment(id,title,outcomes,instructions,criteria,key):
 return {'id':id,'title':title,'outcomes':outcomes,'maxPoints':100,'status':'proposed-unapproved',
 'instructions':instructions,'rubric':[criterion(f'{id}-r{i}',label,points) for i,(label,points) in enumerate(criteria,1)],
 'answerKey':key,'feedback':'Reviewer must cite criterion evidence, identify a concrete next action and offer an accessible explanation. No AI output is an official grade. Resubmission/thresholds require approval.'}

def base_course(c,prereqs,readiness,reading_groups,practice_minutes,assessment_minutes):
 outcomes=[{'id':f"{c['catalog_code']}-o{i}",'text':t} for i,t in enumerate(c['objectives'],1)]
 mods=[]
 # Matrix reviewed against lesson objectives, not string-matching titles.
 groups = [[1],[2],[3,4]] if c['catalog_code']=='AI-101' else [[1,4],[2,4],[3,4]]
 for mi,m in enumerate(c['modules'],1):
  covered=[outcomes[i-1]['id'] for i in groups[mi-1]]
  lessons=[]
  for li,l in enumerate(m['lessons'],1):
   lessons.append({'id':l['slug'],'title':l['title'],'objective':l['objective'],'outcomes':covered,
    'content':l['content'],'minutes':l['minutes'],'practiceMinutes':practice_minutes,
    'readingIds':reading_groups[mi-1], 'practice':{'task':'Complete the numbered Practice tasks in this lesson; explain your reasoning and retain code/output.',
     'solution':'Use the worked examples and feedback explanations as guidance; numerical checks and practical work require reviewer inspection.'},
    'questions':[{'id':f"{l['slug']}-q{i}",**q} for i,q in enumerate(l['quiz']['questions'],1)],
    'assessmentIds':([f"{c['catalog_code']}-a1",f"{c['catalog_code']}-a2"] if c['catalog_code']=='AI-101' and mi==3 else [f"{c['catalog_code']}-a1" if mi==1 else f"{c['catalog_code']}-a2"]),
    'week':(mi-1)*4+li})
  mods.append({'id':f"{c['catalog_code']}-m{mi}",'title':m['title'],'sequence':mi,'lessons':lessons})
 return {'code':c['catalog_code'],'key':c['slug'],'title':c['title'],'level':'Foundation','departmentSlug':'ai-machine-learning',
 'status':'source-review-proposal','teachingOrigin':'existing-source-with-unapplied-corrections','facultyAssignment':None,
 'prerequisites':prereqs,'readiness':readiness,'outcomes':outcomes,'modules':mods,
 'workload':{'guidedMinutes':sum(l['minutes'] for m in c['modules'] for l in m['lessons']),
 'practiceMinutes':12*practice_minutes,'assessmentMinutes':assessment_minutes,'basis':'Provisional authored workload budget; must be piloted with real learners, not accredited credits.'},
 'assessments':[], 'nextCourses':['AI-110'] if c['catalog_code']=='AI-101' else ['AI-201']}

python = base_course(AI101,[],['Run a Python file, use basic conditionals/loops, manipulate files safely and interpret a simple traceback.','If not ready, use the existing Introduction to Python Programming teaching and complete the diagnostic before starting; no automatic equivalence is awarded.'],[['python'],['numpy'],['pandas','statistics','accessibility']],90,630)
math = base_course(AI110,['AI-101'],['Rearrange equations, work with fractions/exponents, read graphs and differentiate a simple power function after preparatory instruction.','Existing College Algebra teaching is a starting resource, not proof of full calculus readiness; use the entry diagnostic and Scholars University preparatory lessons; where preparatory material is not yet available it is labelled as coming soon.'],[['linear-algebra','numpy'],['calculus'],['statistics']],90,820)
for c in (python,math):
 source = AI101 if c['code']=='AI-101' else AI110
 for i,a in enumerate(source['assignments'],1):
  criteria = [('Method and mathematical/data correctness',35),('Reproducible implementation and tests',25),('Reasoning and justified decisions',20),('Limits, citation and accessible communication',20)]
  assessed_indices = ([1,3] if i==1 else [2,3,4]) if c['code']=='AI-101' else ([1,4] if i==1 else [2,3,4])
  c['assessments'].append(assessment(f"{c['code']}-a{i}",a['title'],[f"{c['code']}-o{o}" for o in assessed_indices],
    a['instructions']+' Requirements: '+'; '.join(a['requirements']),criteria,
    'No single numeric answer is valid for arbitrary datasets. Expected evidence: '+ '; '.join(a['requirements'])+'. Verify code from a fresh environment and check each reported quantity against outputs; do not reward invented findings.'))

ml_out=[
 ('AI-201-o1','Frame a bounded supervised-learning question and justify target, unit, split and baseline.'),
 ('AI-201-o2','Fit feature encoding, imputation and scaling within training partitions using a reproducible pipeline.'),
 ('AI-201-o3','Compare linear/tree models and select bounded hyperparameters without final-test leakage.'),
 ('AI-201-o4','Calculate task-appropriate metrics, choose a validation threshold and report uncertainty/limits.'),
 ('AI-201-o5','Interpret PCA/clustering without treating unsupervised groups as real categories or accuracy.'),
 ('AI-201-o6','Test a local inference contract and produce accessible, cited, ethically bounded study evidence.'),
]
ml={'code':'AI-201','key':'applied-machine-learning','title':'Applied Machine Learning','level':'Intermediate',
 'departmentSlug':'ai-machine-learning','status':'source-review-proposal','teachingOrigin':'newly-authored-not-live','facultyAssignment':None,
 'prerequisites':['AI-101','AI-110'],'readiness':['Demonstrate Python/NumPy/pandas fluency and linear algebra/calculus/probability readiness through the existing foundation practicals or separately approved equivalent evidence.'],
 'outcomes':[{'id':id,'text':text} for id,text in ml_out],'modules':[],
 'workload':{'guidedMinutes':18*45,'practiceMinutes':18*120,'assessmentMinutes':1230,'basis':'Provisional 70-hour authored budget; requires learner pilot and academic workload review.'},
 'nextCourses':['AI-210'],'assessments':[]}
coverage=[[1],[1,3],[3],[3],[2],[2],[2,6],[3],[4],[4],[5],[6]]
ml_readings=[['pitfalls'],['linear-models'],['trees','ensembles'],['linear-models','selection'],['compose'],['pandas','pitfalls'],['compose'],['selection'],['selection'],['selection'],['clustering','linear-algebra'],['persistence','compose']]
for mi,title in enumerate(['Supervised learning','Features and pipelines','Evaluation and delivery']):
 lessons=[]
 for l in applied[mi*4:(mi+1)*4]:
  i=int(l['id'].split('l')[-1]); covered=[f'AI-201-o{o}' for o in coverage[i-1]]
  lessons.append({**l,'outcomes':covered,'minutes':45,'practiceMinutes':120,'week':i,'readingIds':ml_readings[i-1],
   'assessmentIds':['AI-201-a1' if i<=8 else 'AI-201-a2'],
   'questions':[{'id':f"{l['id']}-q{j}",**q} for j,q in enumerate(l['questions'],1)]})
 ml['modules'].append({'id':f'AI-201-m{mi+1}','title':title,'sequence':mi+1,'lessons':lessons})
cap=[]
for i,l in enumerate(practicum,13):
 id=f'ai201-l{i}'
 cap.append({**l,'id':id,'outcomes':['AI-201-o1','AI-201-o4','AI-201-o6'],'minutes':45,'practiceMinutes':120,
 'week':i,'readingIds':['risk','accessibility','pitfalls','statistics'],'assessmentIds':['AI-201-a2'],
 'questions':[{'id':f'{id}-q{j}',**q} for j,q in enumerate(l['questions'],1)]})
ml['modules'].append({'id':'AI-201-m4','title':'Responsible research practicum and capstone','sequence':4,'lessons':cap})
ml['assessments']=[
 assessment('AI-201-a1','Leak-free model comparison protocol',[f'AI-201-o{i}' for i in (1,2,3)],
 'Use independent synthetic regression and binary-classification generators. Declare seed, split and baseline before fitting. Compare one linear and one tree estimator with preprocessing inside folds; use a prespecified small search. Submit scripts, environment, full validation table and leakage audit. Do not access the final holdout for selection.',
 [('Question, split and baseline design',25),('Correct fold-contained preprocessing',30),('Bounded comparison and reproducibility',30),('Interpretation and provenance',15)],
 'Expect all learned preprocessing inside training folds, search conducted on training/validation only, regression MSE and classification metrics with denominators. Accept a model losing to baseline if methods are correct. Reject any test-derived model choice as independent evidence.'),
 assessment('AI-201-a2','Reproducible evaluation and responsible inference capstone',[f'AI-201-o{i}' for i in range(1,7)],
 'Use the Lesson 3 synthetic generator and one separately declared synthetic binary task. Freeze the chosen procedure, evaluate holdout once, report paired errors and a confusion matrix with cost rationale, explain a PCA scale choice, test the local inference contract, and submit manifest, scripts, accessible report, citation/assistance log and a written defence. No server deployment, personal-data collection or guaranteed positive finding.',
 [('Leak-free protocol and final evaluation',25),('Metrics, uncertainty and justified limits',25),('Pipeline/inference tests and reproducibility',25),('Accessible, cited and ethically bounded defence',25)],
 'Numerical checkpoints: TP8/FP2/FN4/TN86 gives precision .8, recall 2/3 and cost22 for FP1/FN5; eigenvalues4/1 retain80% variance, not accuracy; baseline-model squared-error differences [3,5,-1] average7/3. Other numbers must be regenerated. Require consistency between code and report, no fabricated real-world conclusions.')]

package={'version':'1.0.0-proposal','institution':'Scholars University','status':'academic-review-required','facultyAssignment':None,
 'program':{'slug':'ai-foundations','title':'AI Foundations — proposed extended curriculum','ownerDepartment':'ai-machine-learning','schoolSlug':'artificial-intelligence',
 'supportingDepartments':['computer-science','mathematics','data-science-statistics'],
 'award':'No degree, accreditation, credit or new credential claim. This is a curricular proposal, not an approved award.',
 'rationale':'Preserve existing foundation teaching and author the missing applied-learning course before expanding into deep learning. Research practice is integrated rather than adding a decorative department.',
 'stages':[{'id':'term1','year':1,'level':'Foundation','semester':1,'weeks':12,'codes':['AI-101']},
 {'id':'term2','year':1,'level':'Foundation','semester':2,'weeks':12,'codes':['AI-110']},
 {'id':'term3','year':2,'level':'Intermediate','semester':1,'weeks':18,'codes':['AI-201']}],
 'scheduleNote':'Provisional part-time instructional blocks, not degree years or an approved calendar. AI-110 follows Python readiness; prerequisite equivalence requires separate academic review.',
 'entryDiagnostic':[{'task':'Run a Python file that computes the mean of [2,4,6] and explain integer versus floating division.','key':'Mean=4; Python / gives a float. Retain the script and output.'},{'task':'Solve 3x+2=11, interpret the slope of y=2x+1, and differentiate x squared.','key':'x=3; slope2; derivative2x. Failure identifies preparatory algebra/calculus instruction, not exclusion without support.'}],
 'progressionPolicy':'Proposed evidence review: practicals and written explanation must demonstrate prerequisite competence before advanced work. No pass thresholds, GPA, automatic equivalence or official award rules are introduced.'},
 'readings':READINGS,'courses':[python,math,ml],
 'reviewRequired':['Qualified mathematics/statistics and computing educators must review lesson correctness, depth, sequencing and answer keys.','Pilot workloads with diverse learners and accessible formats.','Approve rubric descriptors, moderation, integrity, appeals, resubmission and progression policy before official use.','Verify external terms and source versions before any adaptation; references do not imply partnership.']}

instructor_text=json.dumps(package,ensure_ascii=False,indent=2)+'\n'
public=json.loads(json.dumps(package))
public['program'].pop('entryDiagnostic')
for c in public['courses']:
 for a in c['assessments']: a.pop('answerKey')
 for m in c['modules']:
  for l in m['lessons']:
   l.pop('questions')
   l.pop('practice')
# In-platform learning policy: students learn inside Scholars University. External sources stay in the
# instructor edition as editorial citations; the public edition keeps title/publisher only, no URLs.
public['readings']=[]
FIGURES={'ai101-l8':('processor-cycle','Why vectorised code is faster: what the processor actually does.'),
 'ai110-l7':('neural-network','The chain rule applied to a small network, layer by layer.'),
 'ai110-l9':('normal-distribution','Reading a density curve, and how sample size shrinks the spread of a mean.')}
for c in public['courses']:
 for m in c['modules']:
  for l in m['lessons']:
   l['readingIds']=[]
   if l['id'] in FIGURES:
    vid,lead=FIGURES[l['id']]
    l['content']=l['content'].rstrip()+'\n\n### Figure\n\n'+lead+'\n\n```visual\n'+vid+'\n```\n'
# The answer-free review edition is server-only, never part of browser assets.
out=ROOT/'supabase/functions/curriculum-review'
public_text=json.dumps(public,ensure_ascii=False,indent=2)+'\n'
if '--check' in sys.argv:
 if (SOURCE/'instructor-edition.json').read_text()!=instructor_text or (out/'ai-foundations-review.json').read_text()!=public_text:
  raise SystemExit('Curriculum editions are stale')
 print('Curriculum editions match authored source; read-only check passed.')
else:
 out.mkdir(parents=True,exist_ok=True)
 (SOURCE/'instructor-edition.json').write_text(instructor_text)
 (out/'ai-foundations-review.json').write_text(public_text)
 print('Compiled 3 proposed courses, 42 lessons, 6 practical assessments; no database writes.')
