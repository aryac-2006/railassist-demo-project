import React from 'react';
import { Link } from 'react-router-dom';
import { TrainFront, Phone, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="mt-16 border-t border-slate-200 bg-navy-950 text-navy-200">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rail-600">
                <TrainFront className="h-4 w-4" />
              </div>
              <span className="text-base font-bold tracking-tight">RailAssist</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-navy-300">
              An Intelligent Indoor Railway Station Navigation and Passenger Assistance System. Built as a final-year diploma engineering project using React, Leaflet, Node.js, Express, MongoDB/Mongoose, Socket.IO, and A* pathfinding.
            </p>
            <p className="mt-3 text-xs text-amber-300/90">
              Notice: Train schedules, platform alerts, and positioning checkpoints operate on demonstration data unless connected to an authorized railway API.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Passenger Portal
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/navigate" className="hover:text-white">{t.nav.navigate}</Link></li>
              <li><Link to="/trains" className="hover:text-white">{t.nav.trains}</Link></li>
              <li><Link to="/catch-train" className="hover:text-white">{t.nav.catchTrain}</Link></li>
              <li><Link to="/qr-checkpoints" className="hover:text-white">{t.nav.qr}</Link></li>
              <li><Link to="/emergency" className="hover:text-white">{t.nav.emergency}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Railway Helplines (India)
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-rail-300" />
                <span>Rail Madad / Enquiry: <strong className="font-mono text-white">139</strong></span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-400" />
                <span>RPF Security Helpline: <strong className="font-mono text-white">182</strong></span>
              </li>
              <li className="pt-2">
                <Link to="/admin/login" className="text-xs font-semibold text-rail-300 hover:text-white">
                  Station Administrator Login &rarr;
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-xs text-navy-400 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} RailAssist — Final-Year Diploma Engineering Project.</p>
          <p>Indoor navigation uses QR checkpoints &amp; A* shortest-path graph routing.</p>
        </div>
      </div>
    </footer>
  );
}
