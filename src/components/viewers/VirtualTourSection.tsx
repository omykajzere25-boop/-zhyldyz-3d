import { Lock, MapPin } from 'lucide-react';
import { useState } from 'react';
import { PanoramaViewer360 } from './PanoramaViewer360';

interface TourLocation {
  id: string;
  order: string;
  title: string;
  description: string;
  panoramaUrl?: string;
  available: boolean;
  plannedAsset?: string;
}

const TOUR_LOCATIONS: TourLocation[] = [
  {
    id: 'museum',
    order: '01',
    title: 'Тарих мұражайы',
    description:
      'Қолданыстағы жоғары сапалы эквидистантты панорама файлы (museum.jpg, 8192×4096 px). Сфера ішінде 360° бағытта қарау қолжетімді.',
    panoramaUrl: '/assets/panoramas/museum.jpg',
    available: true,
  },
  {
    id: 'corridor',
    order: '02',
    title: 'Мектеп холлы',
    description:
      'Болашақ өтпе нүктесі (hotspot) арқылы қосылатын екінші локация орны. Нақты панорама файлы әлі жүктелмеген.',
    available: false,
    plannedAsset: 'public/assets/panoramas/hall.jpg',
  },
  {
    id: 'lab',
    order: '03',
    title: 'Информатика кабинеті',
    description:
      'Оқу турының үшінші нүктесіне арналған резервтік орын. 2:1 пропорциялы 360° фото қосылғанда өтпе белсенді болады.',
    available: false,
    plannedAsset: 'public/assets/panoramas/lab.jpg',
  },
];

export function VirtualTourSection() {
  const [activeLocationId, setActiveLocationId] = useState<string>('museum');
  const activeLocation =
    TOUR_LOCATIONS.find((loc) => loc.id === activeLocationId && loc.available) ??
    TOUR_LOCATIONS[0];

  return (
    <div id="slot-virtual-tour" data-three-module="virtual-tour-engine" className="flex flex-col gap-5">
      {/* Real active panorama viewport (only genuine available location is loaded) */}
      <PanoramaViewer360
        imageUrl={activeLocation.panoramaUrl}
        title={`${activeLocation.order}. ${activeLocation.title}`}
        slotId="tour-panorama-stage"
      />

      {/* Location selector & hotspot readiness layout */}
      <div className="glass-panel p-5 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[17px] font-semibold text-slate-900">
              Локациялар мен өтпе нүктелері
            </h2>
            <p className="mt-0.5 text-[13px] text-slate-600">
              Қазір 1 нақты панорама қолжетімді. Қосымша панорамалар жүктелген кезде нақты өтпе нүктелері (hotspot) осында қосылады.
            </p>
          </div>
          <span className="font-mono-tabular text-[12px] text-slate-500 whitespace-nowrap">
            1 / {TOUR_LOCATIONS.length} дайын
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {TOUR_LOCATIONS.map((location) => {
            const isActive = activeLocation.id === location.id;
            return (
              <button
                key={location.id}
                type="button"
                disabled={!location.available}
                onClick={() => {
                  if (location.available) setActiveLocationId(location.id);
                }}
                className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                  isActive
                    ? 'border-sky-300 bg-sky-50/90 shadow-sm'
                    : location.available
                      ? 'border-slate-200/80 bg-white/80 hover:border-sky-200 hover:bg-white'
                      : 'cursor-not-allowed border-dashed border-slate-300/80 bg-slate-50/70 opacity-80'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-sky-700">
                    {location.available ? (
                      <MapPin className="h-3.5 w-3.5" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <span className={location.available ? 'text-sky-700' : 'text-slate-500'}>
                      {location.order} · {location.available ? 'Белсенді' : 'Күтілуде'}
                    </span>
                  </span>
                </div>

                <p className="mt-2 font-display text-[15px] font-semibold text-slate-900">
                  {location.title}
                </p>

                <p className="mt-1 text-[12.5px] leading-[1.5] text-slate-600">
                  {location.description}
                </p>

                {location.plannedAsset && (
                  <p className="mt-2.5 font-mono-tabular text-[11px] text-slate-500">
                    {location.plannedAsset}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
