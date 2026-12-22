import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle2, MapPin, Phone, ArrowRight } from 'lucide-react';
import { useStation } from '../../context/StationContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { Badge } from '../../components/common/Badge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export function StationsPage() {
  const { stations, activeCode, selectStation, loading } = useStation();
  const { t, localize } = useLanguage();
  const navigate = useNavigate();

  const handleChoose = (code) => {
    selectStation(code);
    navigate('/navigate');
  };

  if (loading && stations.length === 0) return <LoadingSpinner text={t.common.loading} />;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          {t.common.selectStation}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose a railway station to load its interactive indoor floor map, facilities, trains, and A* navigation graph.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {stations.map((st) => {
          const isActive = st.code === activeCode;
          return (
            <div
              key={st.code}
              className={`card flex flex-col p-6 transition ${
                isActive ? 'border-rail-500 ring-1 ring-rail-500/30' : 'hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-navy-900 font-mono text-sm font-bold text-white">
                    {st.code}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-navy-900">{localize(st, 'name')}</h2>
                    <p className="text-xs font-medium text-slate-500">
                      {st.city}, {st.state} &bull; {st.zone}
                    </p>
                  </div>
                </div>
                {isActive && (
                  <Badge variant="green">
                    <CheckCircle2 className="h-3 w-3" /> Active
                  </Badge>
                )}
              </div>

              <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
                {st.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Building2 className="h-3.5 w-3.5 text-navy-700" />
                  {st.totalPlatforms} Platforms
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-rail-600" />
                  {st.floors?.length || 2} Mapped Levels
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <Phone className="h-3.5 w-3.5 text-emerald-600" />
                  Helpline {st.emergencyHelpline || '139'}
                </span>
                {st.isDemoData && <Badge variant="amber">Sample Graph</Badge>}
              </div>

              <div className="mt-5 flex gap-2">
                <button onClick={() => handleChoose(st.code)} className="btn-primary flex-1">
                  {isActive ? 'Open Station Map' : 'Select & Navigate'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
