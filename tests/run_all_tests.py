"""
Project WhaleLink — SBBWD (Satellite-Based Blue Whale Detection)
Master Unit Test Suite Runner
==============================================================
Runs all unit tests in the tests/ directory and prints
a structured summary of pass/fail results.
"""

import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
TESTS_DIR = PROJECT_ROOT / "tests"

# Add project root and src to sys.path
sys.path.insert(0, str(PROJECT_ROOT))
sys.path.insert(0, str(PROJECT_ROOT / "src"))


def run_unit_tests():
    print("=" * 70)
    print("Project WhaleLink — Master Unit Test Suite")
    print("=" * 70)

    loader = unittest.TestLoader()
    suite = loader.discover(start_dir=str(TESTS_DIR), pattern="test_*.py")

    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)

    print("\n" + "=" * 70)
    print("UNIT TEST EXECUTION SUMMARY")
    print(f"Total Tests Run : {result.testsRun}")
    print(f"Passed          : {result.testsRun - len(result.failures) - len(result.errors)}")
    print(f"Failures        : {len(result.failures)}")
    print(f"Errors          : {len(result.errors)}")
    print("=" * 70)

    if result.wasSuccessful():
        print("[SUCCESS] All Project WhaleLink unit tests PASSED successfully!")
        return 0
    else:
        print("[FAILED] One or more unit tests failed.")
        return 1


if __name__ == "__main__":
    exit_code = run_unit_tests()
    sys.exit(exit_code)
