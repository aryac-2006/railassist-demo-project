import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode, MapPin, CheckCircle2, ArrowRight, Search } from 'lucide-react';
import { useStation } from '../../context/StationContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { api } from '../../services/api';
import { QRCodeSvg } from '../../components/common/QRCodeSvg';
import { Badge } from '../../components/common/Badge';
import { humanizeType } from '../../utils/formatters';

export function QrCheckpointPage() {
  const { nodes, currentCheckpoint, setCheckpoint, station } = useStation();
  const { t, localize } = useLanguage();
  const navigate = useNavigate();

  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);

  const checkpoints = useMemo(
    () => nodes.filter((n) => n.isQrCheckpoint && n.qrCode),
    [nodes]
  );

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setLookingUp(true);
    setError('');
    try {
      const { data } = await api.get(`/stations/qr/${encodeURIComponent(codeInput.trim())}`);
      setCheckpoint(data.node);
      navigate(`/navigate?from=${encodeURIComponent(data.node.nodeKey)}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLookingUp(false);
    }
  };

  const handleSelectCheckpoint = (node) => {
    setCheckpoint(node);
    navigate(`/navigate?from=${encodeURIComponent(node.nodeKey)}`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          {t.qr.title}
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">{t.qr.subtitle}</p>
      </div>

      {/* Honest positioning note + Code entry */}
      <div className="grid gap-5 md:grid-cols-12">
        <div className="card p-5 md:col-span-7">
          <h2 className="text-sm font-bold text-navy-900">Enter Printed Checkpoint ID</h2>
          <p className="mt-1 text-xs text-slate-500">
            Example codes at {station?.name}: <span className="font-mono font-semibold text-navy-800">{checkpoints[0]?.qrCode || 'RA-PUNE-ENT-01'}</span>
          </p>
          <form onSubmit={handleLookup} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="e.g. RA-PUNE-CON-01"
                className="input-field pl-9 font-mono uppercase"
              />
            </div>
            <button type="submit" disabled={lookingUp} className="btn-primary shrink-0">
              <QrCode className="h-4 w-4" />
              {lookingUp ? 'Verifying...' : 'Pin Location'}
            </button>
          </form>
          {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}
        </div>

        <div className="flex flex-col justify-center rounded-xl border border-navy-200 bg-navy-900 p-5 text-white md:col-span-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rail-200">
            <MapPin className="h-4 w-4" /> Active Pinned Location
          </div>
          {currentCheckpoint ? (
            <>
              <p className="mt-2 text-lg font-bold">{localize(currentCheckpoint, 'label')}</p>
              <p className="mt-0.5 font-mono text-xs text-navy-200">
                {currentCheckpoint.qrCode} &bull; {currentCheckpoint.stationCode}
              </p>
              <button
                onClick={() => navigate(`/navigate?from=${encodeURIComponent(currentCheckpoint.nodeKey)}`)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-rail-200 hover:text-white"
              >
                Continue navigating from here <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <p className="mt-2 text-sm text-navy-200">
              No checkpoint pinned yet. Select any checkpoint placard below to simulate scanning it on a passenger phone.
            </p>
          )}
        </div>
      </div>

      {/* Printable Demo QR Placards Grid */}
      <div>
        <h2 className="mb-3 text-lg font-bold text-navy-900">
          Station QR Checkpoints ({checkpoints.length})
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {checkpoints.map((cp) => {
            const isPinned = currentCheckpoint?.nodeKey === cp.nodeKey;
            return (
              <div
                key={cp.nodeKey}
                className={`card flex items-center gap-4 p-4 transition ${
                  isPinned ? 'border-emerald-400 ring-1 ring-emerald-400/40' : 'hover:border-rail-300'
                }`}
              >
                <div className="shrink-0">
                  <QRCodeSvg value={cp.qrCode} size={84} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] font-bold text-rail-700">
                      {cp.qrCode}
                    </span>
                    {isPinned && (
                      <Badge variant="green">
                        <CheckCircle2 className="h-3 w-3" /> Pinned
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-1 truncate text-sm font-bold text-navy-900">
                    {localize(cp, 'label')}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {humanizeType(cp.type)} &bull; {cp.floor === 'fob' ? 'FOB Level' : 'Ground'}
                  </p>
                  <button
                    onClick={() => handleSelectCheckpoint(cp)}
                    className="mt-2.5 inline-flex items-center gap-1 rounded-md bg-navy-900 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-navy-800"
                  >
                    Simulate Scan &amp; Navigate
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
