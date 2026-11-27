from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator


def max_2mb(f):
    if f.size > 2 * 1024 * 1024:
        raise ValidationError('Image must be 2 MB or smaller.')


# JPG, PNG or WebP only (no SVG). ImageField also checks that the file is a real image.
IMG = [FileExtensionValidator(['jpg', 'jpeg', 'png', 'webp']), max_2mb]