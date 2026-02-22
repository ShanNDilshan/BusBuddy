/**
 * Map Page
 * ────────
 * Live school map with:
 * - Google Maps integration
 * - School markers with InfoWindows
 * - Sidebar school list (click to center)
 * - Dark mode map styles
 * - Loading spinner
 * - Memoized markers
 */

import { useState, useMemo, useCallback, memo, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF, InfoWindowF } from '@react-google-maps/api';
import { useQuery } from '@tanstack/react-query';
import { getSchoolsMap } from '../api/mapApi';
import { darkMapStyle, lightMapStyle } from '../../../styles/mapStyles';
import { SkeletonMap } from '../../../components/ui/Skeleton';
import ErrorState from '../../../components/ui/ErrorState';
import {
    MapPinIcon,
    MagnifyingGlassIcon,
    UsersIcon,
    BuildingOfficeIcon,
} from '@heroicons/react/24/outline';

const MAP_CONTAINER_STYLE = {
    width: '100%',
    height: '100%',
};

const DEFAULT_CENTER = { lat: 7.8731, lng: 80.7718 }; // Sri Lanka center
const DEFAULT_ZOOM = 8;

const SchoolListItem = memo(function SchoolListItem({ school, isSelected, onClick }) {
    return (
        <button
            onClick={() => onClick(school)}
            className={`w-full text-left p-3 rounded-xl transition-all duration-200 ${isSelected
                    ? 'bg-brand-50 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-800'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 border border-transparent'
                }`}
        >
            <div className="flex items-start gap-3">
                <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isSelected
                            ? 'bg-brand-400 text-white'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-400'
                        }`}
                >
                    <BuildingOfficeIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                    <p
                        className={`text-sm font-medium truncate ${isSelected
                                ? 'text-brand-500 dark:text-brand-300'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                    >
                        {school.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-500 truncate mt-0.5">
                        {school.address || 'No address'}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                        <UsersIcon className="w-3 h-3 text-slate-400" />
                        <span className="text-xs text-slate-400">{school.user_count} users</span>
                    </div>
                </div>
            </div>
        </button>
    );
});

export default function MapPage() {
    const [selectedSchool, setSelectedSchool] = useState(null);
    const [mapRef, setMapRef] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));

    // Watch for dark mode changes
    useEffect(() => {
        const observer = new MutationObserver(() => {
            setIsDark(document.documentElement.classList.contains('dark'));
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, []);

    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    });

    const schoolsQuery = useQuery({
        queryKey: ['schools', 'map'],
        queryFn: ({ signal }) => getSchoolsMap(signal),
        staleTime: 5 * 60 * 1000,
    });

    const schools = useMemo(() => schoolsQuery.data?.data || [], [schoolsQuery.data]);

    const filteredSchools = useMemo(() => {
        if (!searchTerm) return schools;
        const term = searchTerm.toLowerCase();
        return schools.filter(
            (s) =>
                s.name?.toLowerCase().includes(term) ||
                s.address?.toLowerCase().includes(term),
        );
    }, [schools, searchTerm]);

    const mapOptions = useMemo(
        () => ({
            styles: isDark ? darkMapStyle : lightMapStyle,
            disableDefaultUI: false,
            zoomControl: true,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true,
        }),
        [isDark],
    );

    const handleSchoolClick = useCallback(
        (school) => {
            setSelectedSchool(school);
            if (mapRef && school.latitude && school.longitude) {
                mapRef.panTo({ lat: parseFloat(school.latitude), lng: parseFloat(school.longitude) });
                mapRef.setZoom(14);
            }
        },
        [mapRef],
    );

    const onMapLoad = useCallback((map) => {
        setMapRef(map);
    }, []);

    const center = useMemo(() => {
        if (schools.length > 0) {
            const validSchools = schools.filter((s) => s.latitude && s.longitude);
            if (validSchools.length > 0) {
                const avgLat = validSchools.reduce((sum, s) => sum + parseFloat(s.latitude), 0) / validSchools.length;
                const avgLng = validSchools.reduce((sum, s) => sum + parseFloat(s.longitude), 0) / validSchools.length;
                return { lat: avgLat, lng: avgLng };
            }
        }
        return DEFAULT_CENTER;
    }, [schools]);

    if (loadError) {
        return (
            <ErrorState
                title="Failed to load Google Maps"
                description="Please check your API key and internet connection."
            />
        );
    }

    if (schoolsQuery.isError) {
        return (
            <ErrorState
                title="Failed to load school data"
                description={schoolsQuery.error?.message}
                onRetry={() => schoolsQuery.refetch()}
            />
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Live Map</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    View all schools and their locations
                </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-14rem)]">
                {/* School List Sidebar */}
                <div className="lg:w-80 xl:w-96 flex-shrink-0 card overflow-hidden flex flex-col">
                    {/* Search */}
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700">
                        <div className="relative">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search schools..."
                                className="input-field pl-9 py-2 text-sm"
                            />
                        </div>
                        <p className="text-xs text-slate-400 mt-2">
                            {filteredSchools.length} school{filteredSchools.length !== 1 ? 's' : ''}
                        </p>
                    </div>

                    {/* School list */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-1">
                        {schoolsQuery.isLoading ? (
                            <div className="space-y-3 animate-pulse">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className="p-3 rounded-xl">
                                        <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-700" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
                                                <div className="h-2.5 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : filteredSchools.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                                <MapPinIcon className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2" />
                                <p className="text-sm text-slate-500 dark:text-slate-400">No schools found</p>
                            </div>
                        ) : (
                            filteredSchools.map((school) => (
                                <SchoolListItem
                                    key={school.id}
                                    school={school}
                                    isSelected={selectedSchool?.id === school.id}
                                    onClick={handleSchoolClick}
                                />
                            ))
                        )}
                    </div>
                </div>

                {/* Map */}
                <div className="flex-1 card overflow-hidden min-h-[400px]">
                    {!isLoaded || schoolsQuery.isLoading ? (
                        <SkeletonMap />
                    ) : (
                        <GoogleMap
                            mapContainerStyle={MAP_CONTAINER_STYLE}
                            center={center}
                            zoom={DEFAULT_ZOOM}
                            onLoad={onMapLoad}
                            options={mapOptions}
                        >
                            {schools
                                .filter((s) => s.latitude && s.longitude)
                                .map((school) => (
                                    <MarkerF
                                        key={school.id}
                                        position={{
                                            lat: parseFloat(school.latitude),
                                            lng: parseFloat(school.longitude),
                                        }}
                                        onClick={() => handleSchoolClick(school)}
                                        title={school.name}
                                    />
                                ))}

                            {selectedSchool && selectedSchool.latitude && selectedSchool.longitude && (
                                <InfoWindowF
                                    position={{
                                        lat: parseFloat(selectedSchool.latitude),
                                        lng: parseFloat(selectedSchool.longitude),
                                    }}
                                    onCloseClick={() => setSelectedSchool(null)}
                                >
                                    <div className="p-2 min-w-[200px]">
                                        <h3 className="font-semibold text-slate-900 text-sm mb-1">
                                            {selectedSchool.name}
                                        </h3>
                                        <p className="text-xs text-slate-600 mb-2">
                                            {selectedSchool.address || 'No address available'}
                                        </p>
                                        <div className="flex items-center gap-1 text-xs text-brand-500 font-medium">
                                            <UsersIcon className="w-3.5 h-3.5" />
                                            <span>{selectedSchool.user_count} registered users</span>
                                        </div>
                                    </div>
                                </InfoWindowF>
                            )}
                        </GoogleMap>
                    )}
                </div>
            </div>
        </div>
    );
}
