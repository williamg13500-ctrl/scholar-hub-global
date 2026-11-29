"""AI-110 Mathematics for Machine Learning — full authored curriculum."""

from ai_foundations_content import L, Q

AI110 = {
 "title": "Mathematics for Machine Learning", "slug": "mathematics-for-machine-learning",
 "catalog_code": "AI-110", "dept": "Mathematics", "subject": "Artificial Intelligence",
 "level": "Foundation", "icon": "Sigma", "order": 11, "duration": "6 weeks", "minutes": 2400,
 "description": "Linear algebra, calculus and probability taught through the exact places they appear inside learning algorithms. Worked examples, practice and a knowledge check in every lesson.",
 "skills": ["Linear algebra", "Calculus", "Probability", "Mathematical notation"],
 "objectives": [
   "Interpret vectors, matrices and matrix products geometrically",
   "Differentiate loss functions and explain gradient descent",
   "Apply probability rules and Bayes' theorem to model outputs",
   "Read the mathematical notation used in ML documentation"],
 "modules": [
  {"title": "Module 1 — Vectors and matrices", "description": "The language models are written in.", "lessons": [

L("Lesson 1 — Vectors, norms and dot products", "ai110-l1",
  "Representing an example as a point in space, and measuring between points.",
  "Compute a dot product and a norm by hand and say what each means.", 40,
"""## The simple idea
A vector is a list of numbers that describes one thing. A house with three bedrooms, 120 square metres and one garage is the vector **x** = [3, 120, 1]. Every row of your dataset is a point in a space with one axis per feature.

## Length (norm)
The Euclidean norm measures how far a point is from the origin:

\\[ \\|x\\|_2 = \\sqrt{x_1^2 + x_2^2 + \\dots + x_n^2} \\]

For [3, 4]: √(9 + 16) = 5. The L1 norm, |3| + |4| = 7, sums absolute values instead. Standard ridge penalises the squared L2 norm; lasso penalises the L1 norm (each multiplied by a regularisation strength).

## Dot product
\\[ x \\cdot w = \\sum_i x_i w_i \\]

For x = [3, 120, 1] and weights w = [50, 2, 30]: 150 + 240 + 30 = 420. **That single number is a linear model's prediction.** Linear regression, logistic regression and one neuron of a neural network are all a dot product plus a bias.

## Geometry
\\[ x \\cdot w = \\|x\\|\\,\\|w\\|\\cos\\theta \\]
- Positive → the vectors point broadly the same way.
- Zero → they are orthogonal, they share no direction.
- Negative → they oppose.

Dividing by the norms gives **cosine similarity**, the standard measure of how close two text embeddings are.

## Worked example
```python
import numpy as np
x = np.array([3, 120, 1]); w = np.array([50, 2, 30]); b = 10
prediction = x @ w + b            # 430
cos = (x @ w) / (np.linalg.norm(x) * np.linalg.norm(w))
```

## Practice
1. Compute by hand the L1 and L2 norms of [-2, 3, 6], then check in NumPy.
2. Find a non-zero vector orthogonal to [2, 5].
3. Compute cosine similarity between [1, 0, 1] and [1, 1, 0] and interpret it.

## Mastery check
You can say what a dot product *is* for a machine learning model, not merely how to compute it.""",
  Q("Knowledge check — vectors", [
    {"q": "What is the L2 norm of [3, 4]?", "options": ["7", "5", "12", "25"], "a": 1,
     "e": "Square root of 9 + 16 = 25, so 5."},
    {"q": "A dot product of exactly zero between two non-zero vectors means they are…", "options": ["identical", "orthogonal", "opposite", "parallel"], "a": 1,
     "e": "cos(90 degrees) = 0, so the vectors share no direction."},
    {"q": "In a linear model, x · w + b represents what?", "options": ["The loss", "The prediction for example x", "The gradient", "The learning rate"], "a": 1,
     "e": "Weighted sum of features plus bias is the model output."}])),

L("Lesson 2 — Matrices as transformations", "ai110-l2",
  "Seeing a matrix as something that acts on space, not just a table.",
  "Describe what a given 2x2 matrix does to the plane.", 40,
"""## The simple idea
Multiplying a vector by a matrix moves it. The columns of the matrix tell you exactly where the basis vectors land.

\\[ A = \\begin{bmatrix} 2 & 0 \\\\ 0 & 3 \\end{bmatrix} \\]
sends [1, 0] to [2, 0] and [0, 1] to [0, 3] — a stretch, twice as wide and three times as tall.

## The transformations to recognise
- **Scaling** — diagonal matrix.
- **Rotation** — \\(\\begin{bmatrix}\\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta\\end{bmatrix}\\).
- **Projection** — collapses a dimension; information is lost and cannot be recovered.
- **Shear** — slides one axis along another.

## Determinant
The absolute determinant is the area (or volume) scale factor; its sign records orientation. For the scaling matrix above it is 6. A determinant of **0** means a square transformation is singular and has no inverse. If the design matrix has dependent columns, the inverse of X-transpose-X is unavailable and coefficients are not unique, but least-squares minimisers still exist. Use a pseudoinverse or SVD-based least-squares solver.

## Why this matters
A neural network layer is `Wx + b` followed by a nonlinearity. Training is the search for transformations that move data into an arrangement where classes can be separated. Principal component analysis is a rotation into the directions of greatest variance.

## Worked example
```python
import numpy as np
A = np.array([[2., 1.], [0., 3.]])
v = np.array([1., 1.])
print(A @ v)                 # [3. 3.]
print(np.linalg.det(A))      # 6.0 — area scaled sixfold
B = np.array([[1., 2.], [2., 4.]])
print(np.linalg.det(B))      # 0.0 — second column is twice the first: singular
```

## Practice
1. Sketch where the unit square goes under [[1, 1], [0, 1]].
2. Build a 90-degree rotation matrix and confirm it maps [1, 0] to [0, 1].
3. Construct a singular 3x3 matrix and explain in words which feature is redundant.

## Mastery check
Given a small matrix you can describe its geometric effect and say whether it destroys information.""",
  Q("Knowledge check — matrices", [
    {"q": "A determinant of zero means the matrix…", "options": ["is the identity", "collapses space onto a lower dimension and has no inverse", "rotates without scaling", "is symmetric"], "a": 1,
     "e": "Zero determinant equals singular: the transformation is not reversible."},
    {"q": "The columns of a transformation matrix tell you…", "options": ["the eigenvalues", "where each basis vector lands", "the determinant", "the rank of the data"], "a": 1,
     "e": "That is the fastest way to read a matrix geometrically."},
    {"q": "Which transformation irreversibly loses information?", "options": ["Rotation", "Scaling by 2", "Projection onto a line", "Shear"], "a": 2,
     "e": "Projection collapses a dimension, so the original cannot be recovered."}])),

L("Lesson 3 — Matrix multiplication and shapes", "ai110-l3",
  "Composing transformations and keeping dimensions straight.",
  "Predict the output shape of any chain of matrix operations.", 40,
"""## The simple idea
\\( (AB)_{ij} \\) is the dot product of row *i* of A with column *j* of B. For the product to exist, the inner dimensions must match:

```
(m x n) @ (n x p) -> (m x p)
```
`(32, 784) @ (784, 128) -> (32, 128)`: a batch of 32 images, each flattened to 784 pixels, entering a layer with 128 units.

## Order matters
AB is not BA. Applying a rotation then a scale is not the same as a scale then a rotation.

## A whole neural network layer
```python
import numpy as np
X = np.random.randn(32, 784)      # batch of 32 examples
W = np.random.randn(784, 128) * 0.01
b = np.zeros(128)
H = np.maximum(0, X @ W + b)      # ReLU -> shape (32, 128)
```
Forward propagation is a chain of matrix products with nonlinearities between them. Nothing more exotic is happening.

## Transpose
\\( A^T \\) swaps rows and columns; `(m, n)` becomes `(n, m)`. It appears constantly in backpropagation because the gradient flowing back through `X @ W` involves `W.T` and `X.T`.

## Worked example — debugging a shape error
```
ValueError: matmul: Input operand 1 has a mismatch in its core dimension 0,
with gufunc signature (n?,k),(k,m?)->(n?,m?) (size 784 is different from 128)
```
Read it as: the left operand offers 128 columns, the right expects 784 rows. Either the layer sizes are wrong or you forgot a transpose. Print `.shape` at each step — that solves the great majority of these.

## Practice
1. Which of these are valid: (4,3)@(3,5); (3,4)@(3,5); (5,)@(5,3)?
2. Compute [[1,2],[3,4]] @ [[0,1],[1,0]] by hand and verify.
3. Write the shapes for a three-layer network 784 → 256 → 64 → 10 on a batch of 16.

## Mastery check
Shape errors are a ten-second fix for you, because you track dimensions deliberately.""",
  Q("Knowledge check — matrix products", [
    {"q": "What is the result shape of (32, 784) @ (784, 128)?", "options": ["(784, 128)", "(32, 128)", "(32, 784)", "invalid"], "a": 1,
     "e": "Inner dimensions cancel; outer dimensions remain."},
    {"q": "Is AB always equal to BA?", "options": ["Yes", "No, matrix multiplication is not commutative", "Only for square matrices", "Only for invertible matrices"], "a": 1,
     "e": "Order of transformations changes the result."},
    {"q": "Why does A.T appear in backpropagation?", "options": ["To save memory", "Because the gradient of a matrix product routes through the transpose of the other operand", "It is a convention only", "To make shapes square"], "a": 1,
     "e": "The chain rule for Y = XW gives dX = dY @ W.T and dW = X.T @ dY."}])),

L("Lesson 4 — Eigenvectors and dimensionality intuition", "ai110-l4",
  "Directions a transformation only stretches, and why PCA uses them.",
  "Explain what an eigenvector is and how PCA reduces dimensions.", 40,
"""## The simple idea
For most vectors, a matrix changes both direction and length. An **eigenvector** is a special direction that is only stretched:

\\[ A v = \\lambda v \\]

λ (the eigenvalue) is the stretch factor. λ > 1 means growth along that direction; 0 < λ < 1 means shrinkage; negative means a flip.

## Why AI cares
Take the covariance matrix of your standardised data. Its eigenvectors are the directions in which the data varies most, and the eigenvalues say how much variance lies along each. **Principal component analysis** keeps the top few directions and discards the rest — a compression with a stated cost.

## Worked example
```python
import numpy as np
X = np.random.randn(500, 5) @ np.array([
    [2, 0, 0, 0, 0], [0, 1.5, 0, 0, 0], [0, 0, .2, 0, 0],
    [0, 0, 0, .1, 0], [0, 0, 0, 0, .05]])
Xc = X - X.mean(axis=0)
C = np.cov(Xc, rowvar=False)
values, vectors = np.linalg.eigh(C)
order = np.argsort(values)[::-1]
values = values[order]
explained = values / values.sum()
print(explained.round(3))            # e.g. [0.62 0.35 0.02 0.01 0.  ]
print(explained[:2].sum())           # ~0.97 of variance in 2 directions
```
Reporting "two components retain 97% of variance" is a claim you can defend; "we used PCA" alone is not.

## Cautions
- PCA does not require standardisation. Scaling is a modelling choice: with different units, large-scale features may dominate variance. Standardise when equal feature weighting is appropriate; the example above intentionally centres without standardising to retain its unequal variances.
- Components are combinations of original features, so interpretability drops.
- Variance is not the same as usefulness: a low-variance direction can still be the one that separates classes.

## Practice
1. Find the eigenvalues of [[2, 0], [0, 3]] by inspection and explain why.
2. Run the code above and plot the cumulative explained variance.
3. Choose the smallest number of components retaining 95% of variance and justify it.

## Mastery check
You can define an eigenvector in one sentence and state both the benefit and the cost of PCA.""",
  Q("Knowledge check — eigen-intuition", [
    {"q": "Av = λv says that v is…", "options": ["rotated by A", "only scaled by A, not redirected", "unchanged by A", "the inverse of A"], "a": 1,
     "e": "Eigenvectors keep their direction; the eigenvalue is the scale factor."},
    {"q": "In PCA, the eigenvalues of the covariance matrix tell you…", "options": ["the number of samples", "how much variance lies along each component", "the model accuracy", "the feature names"], "a": 1,
     "e": "Dividing by their sum gives explained variance ratios."},
    {"q": "Why might you standardise features measured in different units before PCA?", "options": ["To remove all outliers", "To prevent a large measurement scale from dominating variance when equal weighting is intended", "To make the matrix square", "To guarantee predictive accuracy"], "a": 1,
     "e": "PCA depends on feature scale. Standardisation is a modelling choice, not a requirement; preserve original scales if their variance weighting is meaningful."}]))]},

  {"title": "Module 2 — Calculus for optimisation", "description": "Why gradients move a model toward a better fit.", "lessons": [

L("Lesson 5 — Derivatives and rates of change", "ai110-l5",
  "Reading a derivative as a slope and as a sensitivity.",
  "Differentiate the functions that appear in loss definitions.", 40,
"""## The simple idea
The derivative \\( f'(x) \\) is the slope of f at x: how much the output changes for a tiny change in input. In machine learning the input is a **parameter** and the output is the **loss**, so the derivative says "if I nudge this weight up, does the error rise or fall, and how fast?"

## The rules you need
- Power: \\( \\frac{d}{dx}x^n = n x^{n-1} \\)
- Constant multiple: \\( \\frac{d}{dx}(cf) = cf' \\)
- Sum: differentiate term by term
- Exponential: \\( \\frac{d}{dx}e^x = e^x \\)
- Logarithm: \\( \\frac{d}{dx}\\ln x = 1/x \\)

## Worked example — squared error for one point
\\[ L(w) = (wx - y)^2 \\]
With the chain rule: \\( L'(w) = 2(wx - y)\\cdot x \\).

Take x = 2, y = 6, w = 1. Prediction = 2, error = −4, so \\( L'(1) = 2(-4)(2) = -16 \\). The slope is negative, so increasing w reduces the loss — which matches intuition, since we are predicting 2 where 6 is required.

## Checking a derivative numerically
```python
def numeric_derivative(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)

L = lambda w: (w * 2 - 6) ** 2
print(numeric_derivative(L, 1.0))   # ≈ -16.0
```
Every autograd implementation is tested this way; you should test your own maths this way too.

## Minima
At a minimum the derivative is zero. Setting \\( L'(w) = 0 \\) and solving is how least squares gets a closed-form answer; when no closed form exists, we descend the slope iteratively instead.

## Practice
1. Differentiate \\( 3x^4 - 5x^2 + 7 \\).
2. Differentiate \\( L(w) = (wx - y)^2 \\) with respect to w and verify numerically for three values.
3. Find where \\( f(x) = x^2 - 6x + 5 \\) is minimised, by calculus and by plotting.

## Mastery check
You can state, for a given weight and example, whether raising that weight will increase or reduce the loss — and by roughly how much.""",
  Q("Knowledge check — derivatives", [
    {"q": "d/dw of (wx - y)^2 with respect to w is…", "options": ["2(wx - y)", "2(wx - y)x", "(wx - y)x", "2x"], "a": 1,
     "e": "Chain rule: outer derivative 2(wx - y) times inner derivative x."},
    {"q": "A negative loss gradient with respect to a weight means…", "options": ["increasing the weight decreases the loss", "the model is broken", "the weight should be set to zero", "the loss is negative"], "a": 0,
     "e": "Gradient descent therefore steps in the direction opposite the gradient."},
    {"q": "At a local minimum of a smooth loss, the derivative is…", "options": ["maximal", "zero", "undefined", "negative"], "a": 1,
     "e": "The slope flattens at a stationary point."}])),

L("Lesson 6 — Partial derivatives and gradients", "ai110-l6",
  "Extending slope to models with millions of parameters.",
  "Compute a gradient vector and interpret its direction.", 40,
"""## The simple idea
With many parameters, you take a **partial derivative** with respect to each one, holding the others fixed. Collect them into a vector and you have the **gradient**:

\\[ \\nabla L = \\left[ \\frac{\\partial L}{\\partial w_1}, \\frac{\\partial L}{\\partial w_2}, \\dots \\right] \\]

The gradient points in the direction of steepest increase. Training therefore steps in the opposite direction.

## Worked example
\\[ L(w_1, w_2) = (w_1 + 2w_2 - 5)^2 \\]
- \\( \\partial L/\\partial w_1 = 2(w_1 + 2w_2 - 5) \\)
- \\( \\partial L/\\partial w_2 = 4(w_1 + 2w_2 - 5) \\)

At (1, 1): the residual is −2, so ∇L = [−4, −8]. The second parameter has twice the influence, because it enters with a coefficient of 2. Reading a gradient tells you which parameters matter.

## Vectorised for a dataset
For linear regression with design matrix X (n × d), targets y and weights w:
\\[ \\nabla L = \\frac{2}{n} X^T (Xw - y) \\]
```python
import numpy as np
def grad(X, y, w):
    residual = X @ w - y
    return 2 / len(y) * X.T @ residual
```
One line computes the slope for every parameter simultaneously. This is why linear algebra and calculus are taught together.

## Practice
1. Compute the gradient of \\( L = w_1^2 + 3w_1w_2 + w_2^2 \\) at (2, −1).
2. Implement `grad` above and check it against a numerical gradient.
3. Explain why a parameter with a consistently near-zero partial derivative barely trains.

## Mastery check
You can write the gradient of a loss as a vector, compute it in matrix form, and verify it numerically.""",
  Q("Knowledge check — gradients", [
    {"q": "The gradient vector points in the direction of…", "options": ["steepest decrease", "steepest increase", "the minimum", "the data mean"], "a": 1,
     "e": "Gradient descent therefore subtracts it."},
    {"q": "For linear regression, 2/n * X.T @ (Xw - y) is…", "options": ["the prediction", "the loss", "the gradient of mean squared error with respect to w", "the learning rate"], "a": 2,
     "e": "It gives one partial derivative per weight in a single matrix product."},
    {"q": "A parameter whose partial derivative is always near zero will…", "options": ["train fastest", "barely change during training", "cause an error", "dominate the loss"], "a": 1,
     "e": "Vanishing gradients are exactly this problem at scale."}])),

L("Lesson 7 — The chain rule and backpropagation", "ai110-l7",
  "How gradients travel backwards through composed functions.",
  "Apply the chain rule through a two-layer computation by hand.", 45,
"""## The simple idea
A network is functions inside functions. The chain rule says the derivative of a composition is the product of the local derivatives:

\\[ \\frac{dL}{dx} = \\frac{dL}{dz}\\cdot\\frac{dz}{dx} \\]

**Backpropagation is the chain rule applied efficiently, from the loss backwards to every parameter.**

## Worked example — one neuron
Forward:
```
z = wx + b
a = sigmoid(z)
L = (a - y)^2
```
Backward, one local derivative at a time:
- \\( dL/da = 2(a - y) \\)
- \\( da/dz = a(1 - a) \\)  (a useful property of the sigmoid)
- \\( dz/dw = x \\), \\( dz/db = 1 \\)

Multiply through:
\\[ \\frac{dL}{dw} = 2(a - y)\\cdot a(1-a)\\cdot x \\]

With x = 1, w = 0, b = 0, y = 1: z = 0, a = 0.5, so dL/dw = 2(−0.5)(0.25)(1) = −0.25. Negative, so w should rise — correct, since we predict 0.5 and want 1.

## Why deep networks struggle
Each sigmoid contributes at most 0.25 to the product. Ten stacked layers multiply ten small numbers and the gradient reaching early layers is effectively zero — the **vanishing gradient** problem. ReLU, whose derivative is 1 for positive inputs, is the standard answer.

## In code
```python
import numpy as np
x, y, w, b = 1.0, 1.0, 0.0, 0.0
z = w * x + b
a = 1 / (1 + np.exp(-z))
dL_dw = 2 * (a - y) * a * (1 - a) * x      # -0.25
w -= 0.5 * dL_dw                            # one gradient step
```

## Practice
1. Derive dL/db for the neuron above.
2. Redo the example with ReLU instead of sigmoid and compare the gradient magnitude.
3. Chain through two layers and write the full expression for the first layer's weight gradient.

## Mastery check
You can propagate a gradient backwards through a small network by hand and explain vanishing gradients from the algebra.""",
  Q("Knowledge check — chain rule", [
    {"q": "Backpropagation is essentially…", "options": ["random search", "the chain rule applied from the loss backwards through the network", "matrix inversion", "a sampling method"], "a": 1,
     "e": "Local derivatives are multiplied along the computational graph."},
    {"q": "The derivative of sigmoid(z) can be written as…", "options": ["a", "a(1 - a)", "1 - a", "a^2"], "a": 1,
     "e": "Its maximum is 0.25 at a = 0.5."},
    {"q": "Why does ReLU help with vanishing gradients?", "options": ["It is faster to compute", "Its derivative is 1 for positive inputs, so gradients are not repeatedly shrunk", "It bounds the output", "It normalises the input"], "a": 1,
     "e": "Multiplying by 1 preserves gradient magnitude through depth."}])),

L("Lesson 8 — Gradient descent step by step", "ai110-l8",
  "The optimisation loop that trains nearly every model you will build.",
  "Implement gradient descent and diagnose a bad learning rate.", 45,
"""## The simple idea
Repeat until the loss stops falling:
\\[ w \\leftarrow w - \\eta \\nabla L(w) \\]
η is the **learning rate**: how far to step along the slope.

## Implementation
```python
import numpy as np

def fit(X, y, lr=0.05, steps=500):
    w = np.zeros(X.shape[1])
    history = []
    for _ in range(steps):
        residual = X @ w - y
        loss = float((residual ** 2).mean())
        grad = 2 / len(y) * X.T @ residual
        w -= lr * grad
        history.append(loss)
    return w, history
```
Record the loss every step. A training run you did not plot is a training run you did not check.

## Diagnosing the learning rate
- **Too small** — the loss falls, but barely; training takes forever.
- **Right** — a fast drop, then a flattening curve.
- **Too large** — the loss oscillates or explodes to `nan`. Divide by ten and retry.

If you see `nan`, the learning rate is nearly always the cause — or unstandardised features producing enormous gradients.

## Batch, stochastic and mini-batch
- **Batch** uses all data per step: stable, slow on large datasets.
- **Stochastic** uses one example: noisy but fast.
- **Mini-batch** (32–256 examples) is the practical default and what every framework does.

## Worked example
```python
rng = np.random.default_rng(0)
X = np.c_[np.ones(200), rng.normal(size=200)]
true_w = np.array([2.0, -3.0])
y = X @ true_w + rng.normal(scale=0.1, size=200)
w, history = fit(X, y, lr=0.1, steps=300)
print(w.round(2), history[0].__round__(3), round(history[-1], 5))
```
Recovering w ≈ [2, −3] from noisy data is the whole of supervised learning in miniature.

## Practice
1. Run the fit with learning rates 0.001, 0.1 and 5; plot all three loss curves.
2. Add a stopping rule that halts when improvement falls below 1e-8.
3. Standardise the features and describe how the loss curve changes.

## Mastery check
You can implement gradient descent from scratch, read its loss curve, and fix a diverging run by reasoning rather than guessing.""",
  Q("Knowledge check — gradient descent", [
    {"q": "The update rule for gradient descent is…", "options": ["w = w + lr * grad", "w = w - lr * grad", "w = grad / lr", "w = lr * w"], "a": 1,
     "e": "Move opposite the direction of steepest increase."},
    {"q": "Your loss becomes nan after a few steps. The most likely cause is…", "options": ["too few epochs", "a learning rate that is too large, or unscaled features", "too much data", "a bug in NumPy"], "a": 1,
     "e": "Reduce the learning rate by an order of magnitude and standardise features."},
    {"q": "Mini-batch gradient descent uses…", "options": ["one example per step", "the whole dataset per step", "a small subset per step, balancing stability and speed", "random weights"], "a": 2,
     "e": "Typically 32 to 256 examples; it is the practical default."}]))]},

  {"title": "Module 3 — Probability and uncertainty", "description": "Reasoning about outputs you cannot be certain of.", "lessons": [

L("Lesson 9 — Random variables and distributions", "ai110-l9",
  "Describing outcomes that vary, and the distributions that model them.",
  "Choose an appropriate distribution for a described quantity.", 40,
"""## The simple idea
A random variable assigns numbers to uncertain outcomes. Discrete variables take countable values (how many clicks); continuous variables take any value in a range (response time).

## The distributions you will actually meet
- **Bernoulli(p)** — a single yes/no. Every binary classifier output is a Bernoulli parameter.
- **Binomial(n, p)** — successes in n independent trials.
- **Normal(μ, σ²)** — symmetric, bell-shaped; sums of many small effects, and the assumed noise in linear regression.
- **Uniform(a, b)** — every value equally likely; used for random initialisation.
- **Poisson(λ)** — counts of rare events per interval.

## Reading a normal distribution
About 68% of values lie within 1σ of the mean, 95% within 2σ, 99.7% within 3σ. When someone says a result is "three sigma", that is the claim being made.

## Worked example
```python
import numpy as np
rng = np.random.default_rng(42)
heights = rng.normal(loc=170, scale=8, size=10_000)
print((np.abs(heights - 170) < 8).mean())    # ≈ 0.68
print(np.percentile(heights, [2.5, 97.5]).round(1))   # ≈ [154.3 185.6]
```

## Where this bites in ML
A classifier that outputs 0.9 is asserting a Bernoulli parameter, not a certainty. If the model is well **calibrated**, roughly 90 of every 100 such predictions are correct. Most untuned neural networks are overconfident, which is a fixable problem — but only if you check.

## Practice
1. Name the distribution for: rain tomorrow; number of defects per batch; measurement noise.
2. Simulate 10,000 Bernoulli(0.3) draws and confirm the mean approaches 0.3.
3. Compute the interval containing 95% of a Normal(50, 5²).

## Mastery check
You can pick a plausible distribution for a described quantity and defend the choice.""",
  Q("Knowledge check — distributions", [
    {"q": "A single yes/no outcome is modelled by which distribution?", "options": ["Normal", "Bernoulli", "Poisson", "Uniform"], "a": 1,
     "e": "Binomial is the count of many Bernoulli trials."},
    {"q": "Roughly what proportion of a normal distribution lies within two standard deviations?", "options": ["68%", "90%", "95%", "99.7%"], "a": 2,
     "e": "One sigma is about 68%, three sigma about 99.7%."},
    {"q": "A well-calibrated classifier outputting 0.9 means…", "options": ["the prediction is certainly right", "about 90% of such predictions are correct", "accuracy is 90%", "the loss is 0.1"], "a": 1,
     "e": "Calibration is about the meaning of the probability, not overall accuracy."}])),

L("Lesson 10 — Expectation and variance", "ai110-l10",
  "The two numbers that summarise any distribution.",
  "Compute expectation and variance and explain the bias-variance trade-off.", 40,
"""## The simple idea
**Expectation** is the long-run average: \\( E[X] = \\sum_i x_i p_i \\). **Variance** is the average squared distance from that average: \\( \\mathrm{Var}(X) = E[(X - E[X])^2] \\). Standard deviation is its square root, back in the original units.

## Worked example — a fair die
E[X] = (1+2+3+4+5+6)/6 = 3.5. Var(X) = E[X²] − (E[X])² = 15.1667 − 12.25 = 2.9167, so σ ≈ 1.71.

## Useful properties
- \\( E[aX + b] = aE[X] + b \\)
- \\( \\mathrm{Var}(aX + b) = a^2\\mathrm{Var}(X) \\) — shifting does not change spread; scaling changes it quadratically.
- For independent variables, variances add.

For n independent, equal-variance measurements with finite variance sigma-squared, the standard error of their mean is sigma divided by the square root of n: four times as many observations halves that standard error. This is not a universal rule for model prediction error.

## Bias and variance in models
Under the usual additive, zero-mean noise setup, expected squared prediction error decomposes into **bias²**, **variance** across training samples and irreducible noise. This decomposition is specific to squared error, not every loss function.
- A linear model on curved data: high bias, low variance — underfitting.
- A deep tree on 200 rows: low bias, high variance — overfitting.
Regularisation deliberately adds bias to cut variance.

## In code
```python
import numpy as np
rng = np.random.default_rng(1)
for n in (10, 100, 1000):
    means = [rng.normal(0, 1, n).mean() for _ in range(2000)]
    print(n, round(float(np.std(means)), 3))   # ≈ 1/sqrt(n)
```

## Practice
1. Compute E and Var for a biased coin worth 1 with p = 0.3, else 0.
2. Verify Var(aX) = a²Var(X) by simulation.
3. Classify these as high bias or high variance: a constant predictor; a 1-nearest-neighbour model.

## Mastery check
You can explain when the standard error of a sample mean scales as one over the square root of n, why this is not every learning curve, and where regularisation sits in the squared-error trade-off.""",
  Q("Knowledge check — expectation and variance", [
    {"q": "Var(aX + b) equals…", "options": ["a*Var(X)", "a^2*Var(X)", "a^2*Var(X) + b", "Var(X) + b"], "a": 1,
     "e": "Adding a constant shifts the distribution without changing its spread."},
    {"q": "For n independent, equal-variance observations with finite variance, the standard error of the mean equals the individual standard deviation divided by…", "options": ["n", "sqrt(n)", "n^2", "log n"], "a": 1,
     "e": "Independent variances add; dividing their sum by n squared gives variance sigma-squared/n for the mean."},
    {"q": "A very deep decision tree fitted to 200 rows most likely has…", "options": ["high bias, low variance", "low bias, high variance", "low bias, low variance", "no error"], "a": 1,
     "e": "It memorises the sample and generalises poorly: overfitting."}])),

L("Lesson 11 — Conditional probability and Bayes' theorem", "ai110-l11",
  "Updating a belief when evidence arrives — and why base rates dominate.",
  "Apply Bayes' theorem to a screening problem and interpret the result.", 45,
"""## The simple idea
\\( P(A \\mid B) \\) is the probability of A **given that** B happened. Bayes' theorem reverses the conditioning:

\\[ P(A \\mid B) = \\frac{P(B \\mid A)\\,P(A)}{P(B)} \\]

## The worked example everyone should know
A disease affects 1 in 1,000 people. A test detects it 99% of the time and has a 5% false positive rate. You test positive. What is the probability you have the disease?

Take 100,000 people:
- 100 have the disease; 99 test positive.
- 99,900 do not; 5% of them — 4,995 — test positive anyway.
- Positives: 99 + 4,995 = 5,094.
- \\( P(\\text{disease} \\mid +) = 99 / 5094 \\approx 1.9\\% \\).

In this hypothetical example, a 99%-sensitive test with a 5% false-positive rate leaves about a 98.1% probability of no disease after a positive result, because the **base rate** is tiny. Sensitivity is not overall accuracy; overall accuracy here is 95.004%.

## Why this matters in AI
Fraud detection, rare-disease models and spam filters all operate on rare positives. A model with 99% accuracy on a 1-in-1,000 problem can be worse than useless — predicting "never" scores 99.9%. Report precision, recall and the base rate, never accuracy alone.

## In code
```python
prior, sensitivity, fpr = 0.001, 0.99, 0.05
posterior = sensitivity * prior / (sensitivity * prior + fpr * (1 - prior))
print(round(posterior, 4))     # 0.0194
```

## Naive Bayes
The classic text classifier applies this rule while assuming features are conditionally independent — "naive", often wrong, and still a strong baseline.

## Practice
1. Redo the calculation with a 1-in-20 base rate and explain the change.
2. Compute precision and recall for the 100,000-person table above.
3. Explain, in plain language, why accuracy is the wrong metric for rare events.

## Mastery check
Given a base rate and test characteristics you can compute the posterior and explain it to a non-specialist.""",
  Q("Knowledge check — Bayes", [
    {"q": "With a 0.1% base rate, a 99%-sensitive test and 5% false positives, a positive result implies roughly…", "options": ["99% chance of disease", "50%", "about 2%", "about 20%"], "a": 2,
     "e": "False positives from the large healthy group swamp the true positives."},
    {"q": "Why is accuracy a poor metric for rare-event detection?", "options": ["It is hard to compute", "Always predicting the majority class already scores very high", "It ignores the training set", "It only works for regression"], "a": 1,
     "e": "Report precision, recall and the base rate instead."},
    {"q": "P(A|B) = P(B|A)P(A)/P(B) is…", "options": ["the chain rule", "Bayes' theorem", "the law of large numbers", "the central limit theorem"], "a": 1,
     "e": "It converts the likelihood into a posterior using the prior."}])),

L("Lesson 12 — Likelihood and maximum likelihood estimation", "ai110-l12",
  "Where loss functions actually come from.",
  "Derive a loss function from a likelihood assumption.", 45,
"""## The simple idea
**Likelihood** asks: given these parameters, how probable is the data I observed? Maximum likelihood estimation (MLE) chooses the parameters that make the observed data most probable.

## Why we use logs
Probabilities of many independent observations multiply, and thousands of numbers below 1 underflow to zero. Taking the logarithm turns the product into a sum, which is numerically stable and easier to differentiate. Maximising the log-likelihood is equivalent to maximising the likelihood, because log is monotonic.

## Worked example 1 — a coin
Eight heads in ten flips. The likelihood of p is \\( p^8(1-p)^2 \\); the log-likelihood is \\( 8\\ln p + 2\\ln(1-p) \\). Differentiate and set to zero:
\\[ \\frac{8}{p} - \\frac{2}{1-p} = 0 \\Rightarrow p = 0.8 \\]
The intuitive answer, derived rather than assumed.

## Worked example 2 — where squared error comes from
Assume \\( y = w^Tx + \\varepsilon \\) with \\( \\varepsilon \\sim \\mathcal{N}(0, \\sigma^2) \\). The log-likelihood of the dataset is
\\[ -\\frac{1}{2\\sigma^2}\\sum_i (y_i - w^Tx_i)^2 + \\text{constant} \\]
Maximising it is exactly **minimising the sum of squared errors**. Least squares is not a convention; it is the consequence of assuming Gaussian noise.

Assume Bernoulli outputs instead and the same derivation produces **cross-entropy**, the standard classification loss:
\\[ -\\sum_i \\left[ y_i\\ln \\hat{p}_i + (1-y_i)\\ln(1-\\hat{p}_i) \\right] \\]

## In code
```python
import numpy as np
def neg_log_likelihood(p, heads=8, tails=2):
    return -(heads * np.log(p) + tails * np.log(1 - p))
grid = np.linspace(0.01, 0.99, 99)
print(round(float(grid[np.argmin([neg_log_likelihood(p) for p in grid])]), 2))  # 0.8
```

## Practice
1. Derive the MLE for p given h heads and t tails in general.
2. Explain in two sentences why cross-entropy, not squared error, is used for classification.
3. Show numerically that maximising log-likelihood and minimising squared error select the same w on a small regression.

## Mastery check
You can name the noise assumption behind a loss function and derive the loss from it.""",
  Q("Knowledge check — likelihood", [
    {"q": "Why maximise the log-likelihood rather than the likelihood?", "options": ["It gives a different answer", "Logs turn products into sums, avoiding underflow and easing differentiation", "Likelihood cannot be computed", "It is faster to type"], "a": 1,
     "e": "log is monotonic, so the maximising parameters are identical."},
    {"q": "Squared error loss follows from assuming what about the noise?", "options": ["Uniform noise", "Gaussian noise with constant variance", "No noise", "Poisson noise"], "a": 1,
     "e": "Maximum likelihood under Gaussian noise is exactly least squares."},
    {"q": "Cross-entropy loss arises from which assumption about the target?", "options": ["Normal", "Bernoulli / categorical outcomes", "Uniform", "Exponential"], "a": 1,
     "e": "It is the negative log-likelihood of a Bernoulli or categorical model."}]))]}],

 "project": "Implement gradient descent from scratch on a real regression problem, explain every update mathematically, and compare your fitted parameters against a closed-form least-squares solution.",
 "assignments": [
   {"title": "Assignment 1 — Linear algebra in practice", "points": 100, "order": 1,
    "objective": "Demonstrate that you can read, compute and interpret the linear algebra inside a model.",
    "instructions": "Submit a notebook link plus a written summary. Show working for every hand calculation before verifying it in code.",
    "requirements": ["Compute norms, dot products and cosine similarity by hand and verify in NumPy",
                     "Describe the geometric effect of three different 2x2 matrices, including a singular one",
                     "Trace the shapes through a three-layer network and explain one deliberate shape error",
                     "Run PCA on a real dataset and report the variance explained by each component",
                     "State one limitation of your PCA result"],
    "skills": ["Linear algebra", "NumPy", "PCA", "Mathematical communication"]},
   {"title": "Assignment 2 — Gradient descent from scratch", "points": 100, "order": 2,
    "objective": "Derive and implement an optimiser, then diagnose its behaviour honestly.",
    "instructions": "No autograd and no scikit-learn fitting. Derive the gradient on paper, implement it, and submit your loss curves and analysis.",
    "requirements": ["Derive the gradient of mean squared error with respect to the weights",
                     "Implement gradient descent and verify against a numerical gradient",
                     "Plot loss curves for at least three learning rates and explain each",
                     "Compare your parameters with the closed-form solution and quantify the difference",
                     "Explain which loss function your noise assumption implies"],
    "skills": ["Calculus", "Optimisation", "NumPy", "Scientific reporting"]}],
}
