"""ClimaScope: climate risk intelligence for smallholder farmers."""

from climascope.client import OpenMeteoClient, WeatherDataError
from climascope.config import Settings
from climascope.indicators import (
    ClimateIndicators,
    RiskAssessment,
    RiskLevel,
    assess_risk,
    compute_indicators,
    generate_crop_advice,
    longest_dry_spell,
)
from climascope.validation import Coordinates, ValidationError, validate_coordinates

__version__ = "1.0.0"

__all__ = [
    "ClimateIndicators",
    "Coordinates",
    "OpenMeteoClient",
    "RiskAssessment",
    "RiskLevel",
    "Settings",
    "ValidationError",
    "WeatherDataError",
    "__version__",
    "assess_risk",
    "compute_indicators",
    "generate_crop_advice",
    "longest_dry_spell",
    "validate_coordinates",
]
