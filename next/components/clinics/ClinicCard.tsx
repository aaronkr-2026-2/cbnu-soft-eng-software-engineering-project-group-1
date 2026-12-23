import { useState } from 'react';
import Link from 'next/link';
import { memberImageUrl } from '../../libs/api/image-url';
import {
  Card,
  CardContent,
  CardMedia,
  Rating,
  Typography,
} from '@mui/material';
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined';
import { memberName, type PublicMember } from '../../libs/api/public-members';

interface ClinicCardProps {
  clinic: PublicMember;
}

const DEFAULT_CLINIC_IMAGE = '/images/clinics/defaultClinic.png';

export function ClinicCard({ clinic }: ClinicCardProps) {
  const name = memberName(clinic);
  const image = memberImageUrl(clinic.memberImage, DEFAULT_CLINIC_IMAGE);
  const [failedImage, setFailedImage] = useState<string>();
  const hasClinicImage =
    image !== DEFAULT_CLINIC_IMAGE && image !== failedImage;

  return (
    <Card
      component="article"
      variant="outlined"
      className="clinic-summary-card"
    >
      <Link
        className="profile-card-link"
        href={`/clinics/${encodeURIComponent(clinic._id)}`}
        aria-label={`View profile for ${name}`}
      >
        <CardMedia
          component="img"
          className="clinic-summary-card__image"
          image={hasClinicImage ? image : DEFAULT_CLINIC_IMAGE}
          alt={hasClinicImage ? `${name} clinic` : 'Default clinic image'}
          loading="lazy"
          onError={hasClinicImage ? () => setFailedImage(image) : undefined}
        />
        <CardContent className="clinic-summary-card__content">
          <Typography
            component="h3"
            variant="h6"
            className="clinic-summary-card__name"
          >
            {name}
          </Typography>
          <Typography component="p" className="clinic-summary-card__address">
            <LocationOnOutlined fontSize="small" aria-hidden="true" />
            <span>
              {clinic.memberAddress?.trim() || 'Address not provided'}
            </span>
          </Typography>
          <div
            className="clinic-summary-card__rating"
            aria-label="No patient ratings yet; five-star rating scale"
          >
            {/* Empty stars indicate a planned feature, not a zero-star score. */}
            <span aria-hidden="true">
              <Rating value={null} readOnly size="small" />
            </span>
            <Typography component="span" variant="body2">
              No patient ratings yet
            </Typography>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
