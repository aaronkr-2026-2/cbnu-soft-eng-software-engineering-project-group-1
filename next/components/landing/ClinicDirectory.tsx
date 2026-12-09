import { useState } from 'react';
import { ClinicCard } from '../clinics/ClinicCard';
import { Button, InputAdornment, Skeleton, TextField } from '@mui/material';
import LocalHospitalOutlined from '@mui/icons-material/LocalHospitalOutlined';
import SearchRounded from '@mui/icons-material/SearchRounded';
import { memberName } from '../../libs/api/public-members';
import { useMembers } from '../../libs/hooks/useMembers';

export function ClinicDirectory() {
  const { members, loading, error, retry } = useMembers();
  const [search, setSearch] = useState('');
  const matching = members.filter((member) =>
    [memberName(member), member.memberAddress, member.memberDesc]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <section
      className="landing-directory section"
      id="clinics"
      aria-labelledby="clinics-title"
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FIND YOUR CARE TEAM</span>
            <h2 id="clinics-title">
              Good care starts
              <br />
              with the right connection.
            </h2>
          </div>
          <p>
            Explore clinics and their doctors.
            <br />
            Take your next step with a little more clarity.
          </p>
        </div>
        <p>
          Clinics shown are those represented in the first 100 listed doctors.
        </p>
        <div className="directory-toolbar">
          <TextField
            label="Search clinics"
            placeholder="Clinic name or location"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            size="small"
            fullWidth
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded />
                  </InputAdornment>
                ),
              },
            }}
          />
          <span role="status" aria-live="polite">
            {loading
              ? 'Finding clinics…'
              : error
                ? 'Directory unavailable'
                : `${matching.length} ${matching.length === 1 ? 'clinic' : 'clinics'}`}
          </span>
        </div>
        {loading && (
          <div
            className="clinic-grid"
            role="status"
            aria-label="Loading clinics"
          >
            {[0, 1, 2].map((key) => (
              <Skeleton key={key} variant="rounded" height={270} />
            ))}
          </div>
        )}
        {!loading && error && (
          <div className="directory-state">
            <LocalHospitalOutlined />
            <h3>A connection worth waiting for.</h3>
            <p>{error}</p>
            <Button variant="outlined" onClick={retry}>
              Try again
            </Button>
          </div>
        )}
        {!loading && !error && matching.length === 0 && (
          <div className="directory-state">
            <SearchRounded />
            <h3>
              {members.length
                ? 'No matching clinics'
                : 'Our clinic directory is getting started.'}
            </h3>
            <p>
              {members.length
                ? 'Try a different clinic name or location.'
                : 'There are no clinics listed yet. Please check back soon.'}
            </p>
            {search && (
              <Button onClick={() => setSearch('')}>Clear search</Button>
            )}
          </div>
        )}
        {!loading && !error && (
          <div className="clinic-grid">
            {matching.map((clinic) => (
              <ClinicCard key={clinic._id} clinic={clinic} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
