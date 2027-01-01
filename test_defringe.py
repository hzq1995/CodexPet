# SPDX-License-Identifier: MIT
"""Synthetic frame checks for the optional offline dragon colour repair."""
import unittest

import numpy as np

from defringe import N, mint, planes


class DragonEdges(unittest.TestCase):
    def test_cyan_shadows_and_holes(self):
        frame = np.empty(N * 5 // 2, np.uint8)
        y, u, v, alpha = planes(frame)
        y[:] = 170
        u[:] = 132
        v[:] = 122
        alpha[:] = 0
        alpha[80:640, 80:560] = 255
        alpha[80, 80:560] = 80
        alpha[320:330, 330:340] = 0
        # At the contour, a golden detail, a saturated blue and clean lilac.
        u[40, 60:63] = [92, 164, 139]
        v[40, 60:63] = [142, 112, 132]
        original = frame.copy()
        before = mint(frame, True)
        after = mint(frame, False)
        self.assertGreater(before[0], 0)
        self.assertEqual(after[0], 0)
        self.assertGreaterEqual(v[40, 80], 130)
        self.assertGreaterEqual(v[159, 165], 130)
        self.assertEqual(v[120, 120], 122)
        self.assertEqual(v[0, 0], 122)
        y0, u0, v0, alpha0 = planes(original)
        np.testing.assert_array_equal(y, y0)
        np.testing.assert_array_equal(alpha, alpha0)
        np.testing.assert_array_equal(u[40, 60:63], u0[40, 60:63])
        np.testing.assert_array_equal(v[40, 60:63], v0[40, 60:63])

    def test_fully_transparent_and_fully_opaque_frames(self):
        for opacity in [0, 255]:
            frame = np.full(N * 5 // 2, 125, np.uint8)
            planes(frame)[-1][:] = opacity
            original = frame.copy()
            self.assertEqual(mint(frame, True), [0, 0])
            np.testing.assert_array_equal(frame, original)
