"""Concrete academic arithmetic and draft policy checks; no learner/DB writes."""
import sys
import unittest
from pathlib import Path
from unittest.mock import patch
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "ai-foundations/v1"))
from reference_labs import (clean_table, vector_metrics, grouped_report, algebra_lab,
                            gradient_lab, comparison_lab, capstone_lab, predict_rows, synthetic_tasks)
from review_rules import FRAMEWORK, progression_review, rubric_total


class DraftQualityRules(unittest.TestCase):
    def test_policy_is_not_official_and_has_no_pass_mark(self):
        self.assertEqual(FRAMEWORK["status"], "proposed-not-in-force")
        self.assertIs(FRAMEWORK["officialGradeEffect"], False)
        self.assertIsNone(FRAMEWORK["assessment"]["numericPassThreshold"])

    def test_one_supported_revision_default_fourteen_days_no_cap(self):
        self.assertEqual(FRAMEWORK["resubmission"]["guidedRevisions"], 1)
        self.assertEqual(FRAMEWORK["resubmission"]["defaultWindowCalendarDays"], 14)
        self.assertIsNone(FRAMEWORK["resubmission"]["gradeCap"])

    def test_calibration_weights_total_one_hundred(self):
        criteria = [{"points": 35, "rating": "strong"}, {"points": 25, "rating": "competent"},
                    {"points": 20, "rating": "developing"}, {"points": 20, "rating": "insufficient"}]
        self.assertEqual(rubric_total(criteria), 63.75)
        with self.assertRaises(ValueError):
            rubric_total([{"points": 99, "rating": "strong"}])
        with self.assertRaises(ValueError):
            rubric_total([{"points": 100, "rating": "unknown"}])
        with self.assertRaises(ValueError):
            rubric_total([{"points": -10, "rating": "strong"}, {"points": 110, "rating": "strong"}])

    def test_missing_essential_outcome_cannot_be_compensated(self):
        self.assertEqual(progression_review({"o1": "demonstrated"}, ["o1", "o2"], {"p1": True}),
                         "preparatory-support-and-reassessment")

    def test_all_practicals_require_review(self):
        self.assertEqual(progression_review({"o1": "demonstrated"}, ["o1"], {"p1": False}),
                         "practical-review-required")

    def test_moderation_disagreement_blocks_progression(self):
        self.assertEqual(progression_review({"o1": "demonstrated"}, ["o1"], {"p1": True}, True),
                         "moderation-required")

    def test_complete_evidence_is_only_a_human_review_recommendation(self):
        self.assertEqual(progression_review({"o1": "demonstrated"}, ["o1"], {"p1": True}),
                         "ready-for-human-progression-review")
        self.assertEqual(progression_review({}, [], {}), "insufficient-evidence")
        with self.assertRaises(ValueError):
            progression_review({"o1": "passed"}, ["o1"], {"p1": True})
        with self.assertRaises(ValueError):
            progression_review({"o1": "demonstrated"}, ["o1"], {"p1": "yes"})


class WorkedAcademicReferences(unittest.TestCase):
    def test_cleaning_counts_and_training_only_imputation(self):
        lab = clean_table()
        self.assertEqual(len(lab["raw"]), 7)
        self.assertEqual(len(lab["cleaned"]), 6)
        self.assertEqual(lab["duplicates"], 1)
        self.assertEqual(lab["cleaned"]["parse_failed"].sum(), 1)
        self.assertEqual(lab["cleaned"]["temperature_missing"].sum(), 2)
        self.assertEqual(lab["median"], 13)
        self.assertEqual(lab["heldout"]["temperature_filled"].tolist(), [13, 40])
        self.assertEqual(lab["train"]["temperature_missing"].tolist(), [False, False, True, False])
        self.assertEqual(lab["raw"].loc[4, "temperature"], "bad")

    def test_grouped_counts_mean_sample_spread_and_missing_denominator(self):
        lab = grouped_report()
        a, b = lab["groups"].loc["Station A"], lab["groups"].loc["Station B"]
        self.assertEqual(a["count"], 1)
        self.assertEqual(a["mean"], 10)
        self.assertTrue(np.isnan(a["std"]))
        self.assertEqual(b["count"], 3)
        self.assertAlmostEqual(b["mean"], 73 / 3)
        self.assertAlmostEqual(b["std"] ** 2, 589 / 3)
        self.assertAlmostEqual(lab["missingFraction"], 2 / 6)
        self.assertAlmostEqual(lab["deviations"].sum(), 0)

    def test_metric_hand_answers_and_shape_finiteness_guard(self):
        metrics = vector_metrics([1, 2, 3], [1, 4, 2])
        self.assertEqual(metrics["mae"], 1)
        self.assertAlmostEqual(metrics["rmse"], np.sqrt(5 / 3))
        self.assertEqual(vector_metrics([1, 2], [1, 2]), {"mae": 0, "rmse": 0})
        for actual, predicted in (([], []), ([1, 2], [[1], [2]]), ([1], [np.inf]), ([np.nan], [1])):
            with self.assertRaises(ValueError):
                vector_metrics(actual, predicted)

    def test_algebra_hand_answers_shapes_and_pca_variance(self):
        lab = algebra_lab()
        self.assertEqual(lab["l1"], 11)
        self.assertEqual(lab["l2"], 7)
        self.assertEqual(lab["orthogonal"], 0)
        self.assertAlmostEqual(lab["cosine"], .5)
        self.assertEqual(lab["shapes"], [(5, 3), (5, 4), (5, 2), (5, 1)])
        np.testing.assert_allclose(lab["eigenvalues"], [4, 1])
        np.testing.assert_allclose(lab["varianceRatio"], [.8, .2])
        self.assertEqual(np.linalg.matrix_rank(lab["transforms"]["projection"]), 1)
        np.testing.assert_allclose(lab["transforms"]["quarter_turn"] @ [1, 0], [0, 1])

    def test_gradient_finite_difference_and_step_stability(self):
        lab = gradient_lab()
        np.testing.assert_allclose(lab["analytic"], [-1.6, -9.2])
        np.testing.assert_allclose(lab["analytic"], lab["numerical"], atol=1e-8)
        np.testing.assert_allclose(lab["solution"], [1, 2], atol=1e-10)
        np.testing.assert_allclose(lab["fits"][.2], lab["solution"], atol=1e-10)
        self.assertEqual(lab["stableRateUpperBound"], .5)
        self.assertLess(lab["histories"][.05][-1], lab["histories"][.05][0])
        self.assertGreater(lab["histories"][.6][-1], lab["histories"][.6][0])

    def test_holdout_values_cannot_change_model_selection_or_training_state(self):
        original = comparison_lab()
        x, regression, binary = synthetic_tasks()
        changed_x, changed_regression, changed_binary = x.copy(), regression.copy(), binary.copy()
        changed_x[180:] = 9999
        changed_regression[180:] = -9999
        changed_binary[180:] = 1 - changed_binary[180:]
        with patch("reference_labs.synthetic_tasks", return_value=(changed_x, changed_regression, changed_binary)):
            changed = comparison_lab()
        self.assertEqual(original["results"], changed["results"])
        self.assertFalse(set(original["split"]["train"]) & set(original["split"]["holdout"]))
        for task in original["models"]:
            np.testing.assert_allclose(original["models"][task].named_steps["impute"].statistics_,
                                       changed["models"][task].named_steps["impute"].statistics_)
            self.assertEqual(len(original["results"][task]["validation"]), 2)
            for row in original["results"][task]["validation"]:
                self.assertEqual(len(row["foldLosses"]), 3)

    def test_capstone_paired_metric_identity_and_contract_failures(self):
        lab = capstone_lab()
        self.assertAlmostEqual(lab["pairedDifferenceMean"], lab["baselineMse"] - lab["regressionMse"])
        self.assertEqual(lab["confusion"].sum(), 60)
        tn, fp, fn, tp = lab["confusion"].ravel()
        self.assertAlmostEqual(lab["precision"], tp / (tp + fp))
        self.assertAlmostEqual(lab["recall"], tp / (tp + fn))
        self.assertEqual(lab["falsePositiveCost1FalseNegativeCost5"], fp + 5 * fn)
        self.assertEqual(lab["threshold"], .5)
        self.assertLessEqual(lab["pairedInterval"][0], lab["pairedInterval"][1])
        model = lab["study"]["models"]["regression"]
        self.assertEqual(predict_rows(model, [[1, 2]]).shape, (1,))
        for rows in ([], [[1]], [[1, 2, 3]], [[np.nan, 2]], [[np.inf, 2]], [["bad", 2]]):
            with self.assertRaises(ValueError):
                predict_rows(model, rows)


if __name__ == "__main__":
    unittest.main()