import React, { useEffect, useRef, useState } from 'react';
import ArcGISMap from '@arcgis/core/Map';
import Basemap from '@arcgis/core/Basemap';
import TileLayer from '@arcgis/core/layers/TileLayer';
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer';
import MapView from '@arcgis/core/views/MapView';
import Graphic from '@arcgis/core/Graphic';
import Point from '@arcgis/core/geometry/Point';
import Polyline from '@arcgis/core/geometry/Polyline';
import Polygon from '@arcgis/core/geometry/Polygon';
import Circle from '@arcgis/core/geometry/Circle';
import SimpleMarkerSymbol from '@arcgis/core/symbols/SimpleMarkerSymbol';
import SimpleLineSymbol from '@arcgis/core/symbols/SimpleLineSymbol';
import SimpleFillSymbol from '@arcgis/core/symbols/SimpleFillSymbol';
import TextSymbol from '@arcgis/core/symbols/TextSymbol';
import * as reactiveUtils from '@arcgis/core/core/reactiveUtils';

import { FieldAssetRecord, FieldWorkOrder } from '../contracts/sharedApiContract';
import { OMAN_FIELD_CENTER } from '../data/fieldDataset';

export type MobileBasemapId = 'light' | 'street' | 'satellite';

export interface MobileMapOverlayRoute {
  id: string;
  label: string;
  path: [number, number][];
  color: string;
  dashed?: boolean;
  width?: number;
}

interface MobileOmanMapProps {
  assets: FieldAssetRecord[];
  workOrders?: FieldWorkOrder[];
  selectedAssetId?: string | null;
  gpsPoint?: [number, number] | null;
  gpsAccuracyM?: number | null;
  isOnline?: boolean;
  basemap?: MobileBasemapId;
  center?: [number, number];
  zoom?: number;
  flyTo?: { center: [number, number]; zoom: number; key?: string | number } | null;
  visibleLayers?: Record<string, boolean>;
  overlayRoutes?: MobileMapOverlayRoute[];
  draftPin?: [number, number] | null;
  draftPath?: [number, number][];
  draftPolygon?: [number, number][];
  interactiveTap?: boolean;
  compact?: boolean;
  onSelectAsset?: (asset: FieldAssetRecord) => void;
  onTapMapCoord?: (lat: number, lng: number) => void;
  mapCtrlRef?: React.MutableRefObject<{
    zoomIn: () => void;
    zoomOut: () => void;
    goTo: (c: [number, number], z: number) => void;
  } | null>;
}

function createEsriBasemap(id: MobileBasemapId): Basemap {
  if (id === 'satellite') {
    return new Basemap({
      baseLayers: [
        new TileLayer({
          url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',
        }),
      ],
      referenceLayers: [
        new TileLayer({
          url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer',
        }),
      ],
    });
  }
  if (id === 'street') {
    return new Basemap({
      baseLayers: [
        new TileLayer({
          url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer',
        }),
      ],
    });
  }
  return new Basemap({
    baseLayers: [
      new TileLayer({
        url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer',
      }),
    ],
    referenceLayers: [
      new TileLayer({
        url: 'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer',
      }),
    ],
  });
}

function hexRgba(hex: string, a = 1): [number, number, number, number] {
  const c = hex.replace('#', '');
  return [
    parseInt(c.slice(0, 2), 16) || 0,
    parseInt(c.slice(2, 4), 16) || 0,
    parseInt(c.slice(4, 6), 16) || 0,
    a,
  ];
}

const toLngLat = (pt: [number, number]): [number, number] => [pt[1], pt[0]];

export const MobileOmanMap: React.FC<MobileOmanMapProps> = ({
  assets,
  workOrders = [],
  selectedAssetId,
  gpsPoint,
  gpsAccuracyM = 3,
  isOnline = true,
  basemap = 'light',
  center = OMAN_FIELD_CENTER,
  zoom = 13,
  flyTo,
  visibleLayers,
  overlayRoutes = [],
  draftPin,
  draftPath = [],
  draftPolygon = [],
  interactiveTap = false,
  compact = false,
  onSelectAsset,
  onTapMapCoord,
  mapCtrlRef,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<ArcGISMap | null>(null);
  const viewRef = useRef<MapView | null>(null);
  const featuresLayerRef = useRef<GraphicsLayer | null>(null);
  const gpsLayerRef = useRef<GraphicsLayer | null>(null);
  const [currentZoom, setCurrentZoom] = useState(zoom);

  const cbRef = useRef({ onSelectAsset, onTapMapCoord, interactiveTap });
  cbRef.current = { onSelectAsset, onTapMapCoord, interactiveTap };

  useEffect(() => {
    if (!containerRef.current) return;

    const featuresLayer = new GraphicsLayer();
    const gpsLayer = new GraphicsLayer();

    const map = new ArcGISMap({
      basemap: createEsriBasemap(basemap),
      layers: [featuresLayer, gpsLayer],
    });

    const view = new MapView({
      container: containerRef.current,
      map,
      center: [center[1], center[0]],
      zoom,
      popupEnabled: false,
      ui: { components: compact ? [] : (['attribution'] as never[]) },
    });

    mapRef.current = map;
    viewRef.current = view;
    featuresLayerRef.current = featuresLayer;
    gpsLayerRef.current = gpsLayer;

    if (mapCtrlRef) {
      mapCtrlRef.current = {
        zoomIn: () => {
          view.goTo({ zoom: Math.min(19, Math.round(view.zoom + 1)) }, { duration: 220 }).catch(() => {});
        },
        zoomOut: () => {
          view.goTo({ zoom: Math.max(5, Math.round(view.zoom - 1)) }, { duration: 220 }).catch(() => {});
        },
        goTo: (c, z) => {
          view.goTo({ center: [c[1], c[0]], zoom: z }, { duration: 550 }).catch(() => {});
        },
      };
    }

    const zWatch = reactiveUtils.watch(
      () => Math.round(view.zoom),
      (z) => {
        if (typeof z === 'number' && !Number.isNaN(z)) setCurrentZoom(z);
      }
    );

    const clickHandle = view.on(
      'click',
      async (event: { mapPoint?: Point | null; x: number; y: number }) => {
        if (
          cbRef.current.interactiveTap &&
          event.mapPoint &&
          event.mapPoint.latitude != null &&
          event.mapPoint.longitude != null
        ) {
          cbRef.current.onTapMapCoord?.(
            Number(event.mapPoint.latitude.toFixed(5)),
            Number(event.mapPoint.longitude.toFixed(5))
          );
        }
        try {
          const hit = await view.hitTest({ x: event.x, y: event.y });
        const found = hit.results.find((r) => r.type === 'graphic' && r.graphic?.attributes?.__asset);
        if (found && found.type === 'graphic') {
          cbRef.current.onSelectAsset?.(found.graphic.attributes.__asset as FieldAssetRecord);
        }
      } catch {
        // Ignore hitTest cancel
      }
    });

    return () => {
      zWatch.remove();
      clickHandle.remove();
      view.destroy();
      viewRef.current = null;
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.basemap = createEsriBasemap(basemap);
  }, [basemap]);

  useEffect(() => {
    if (!viewRef.current || !flyTo) return;
    viewRef.current
      .goTo({ center: [flyTo.center[1], flyTo.center[0]], zoom: flyTo.zoom }, { duration: 550 })
      .catch(() => {});
  }, [flyTo?.center[0], flyTo?.center[1], flyTo?.zoom, flyTo?.key]);

  // Render assets, work order badges, overlay routes, and GPS beacon
  useEffect(() => {
    const fLayer = featuresLayerRef.current;
    const gLayer = gpsLayerRef.current;
    if (!fLayer || !gLayer) return;

    fLayer.removeAll();
    gLayer.removeAll();

    const isLayerVisible = (type: FieldAssetRecord['assetType']) => {
      if (!visibleLayers) return true;
      if (type === 'Coverage Area' || type === 'Customer Service Area') return visibleLayers.coverage ?? true;
      if (type === 'Fiber Route' || type === 'Backbone Route' || type === 'DWDM Route')
        return visibleLayers.fiber ?? true;
      if (type === 'Duct Route' || type === 'Utility Corridor') return visibleLayers.ducts ?? true;
      return visibleLayers.nodes ?? true;
    };

    const filtered = assets.filter((a) => isLayerVisible(a.assetType));

    // Polygons
    filtered
      .filter((a) => a.geometryType === 'Polygon' && a.polygon)
      .forEach((a) => {
        fLayer.add(
          new Graphic({
            geometry: new Polygon({ rings: [[...a.polygon!.map(toLngLat), toLngLat(a.polygon![0])]] }),
            symbol: new SimpleFillSymbol({
              color: hexRgba('#009CA6', 0.18),
              outline: { color: hexRgba('#009CA6', 0.85), width: 1.5 },
            }),
            attributes: { __asset: a },
          })
        );
      });

    // Polylines
    filtered
      .filter((a) => a.geometryType === 'LineString' && a.path)
      .forEach((a) => {
        const isPlanned = a.operationalStatus === 'Planned';
        const isBackbone = a.assetType === 'Backbone Route';
        const isDuct = a.assetType === 'Duct Route';
        const color = isBackbone ? '#74158C' : isDuct ? '#64748B' : isPlanned ? '#AD008B' : '#009CA6';
        fLayer.add(
          new Graphic({
            geometry: new Polyline({ paths: [a.path!.map(toLngLat)] }),
            symbol: new SimpleLineSymbol({
              color: hexRgba(color, 0.92),
              width: isBackbone ? 3.5 : 2.8,
              style: isPlanned || isDuct ? 'dash' : 'solid',
            }),
            attributes: { __asset: a },
          })
        );
      });

    // Custom comparison overlay routes (As-Built vs Planned)
    overlayRoutes.forEach((r) => {
      if (r.path.length < 2) return;
      fLayer.add(
        new Graphic({
          geometry: new Polyline({ paths: [r.path.map(toLngLat)] }),
          symbol: new SimpleLineSymbol({
            color: hexRgba(r.color, 0.95),
            width: r.width ?? 4,
            style: r.dashed ? 'dash' : 'solid',
          }),
        })
      );
    });

    // Points (with clustering cue when zoomed out < 11)
    const pointAssets = filtered.filter((a) => a.geometryType === 'Point' && a.point);
    pointAssets.forEach((a) => {
      const isSelected = a.id === selectedAssetId;
      const unverified = a.verificationStatus !== 'Verified';
      const color =
        a.assetType === 'POP'
          ? '#74158C'
          : a.assetType === 'OLT'
          ? '#2563EB'
          : a.assetType === 'FDH'
          ? '#D97706'
          : a.assetType === 'NAP'
          ? '#009CA6'
          : a.assetType === 'Splitter'
          ? '#9333EA'
          : '#475569';

      const pt = new Point({ longitude: a.point![1], latitude: a.point![0] });

      if (isSelected) {
        fLayer.add(
          new Graphic({
            geometry: pt,
            symbol: new SimpleMarkerSymbol({
              style: 'circle',
              size: 24,
              color: hexRgba('#AD008B', 0.22),
              outline: { color: hexRgba('#AD008B', 0.8), width: 2 },
            }),
          })
        );
      }

      fLayer.add(
        new Graphic({
          geometry: pt,
          symbol: new SimpleMarkerSymbol({
            style: a.assetType === 'NAP' || a.assetType === 'Chamber' ? 'circle' : 'square',
            size: isSelected ? 15 : 11,
            color: hexRgba(color, 0.96),
            outline: {
              color: unverified ? hexRgba('#D97706', 1) : [255, 255, 255, 1],
              width: unverified ? 2.2 : 1.75,
            },
          }),
          attributes: { __asset: a },
        })
      );

      if (currentZoom >= 12 || isSelected) {
        fLayer.add(
          new Graphic({
            geometry: pt,
            symbol: new TextSymbol({
              text: a.id,
              color: [23, 32, 51, 0.95],
              haloColor: [255, 255, 255, 0.95],
              haloSize: 1.5,
              yoffset: -14,
              font: { size: 9, weight: 'bold', family: 'Inter, sans-serif' },
            }),
          })
        );
      }
    });

    // Work Order Task Pins
    workOrders
      .filter((wo) => wo.businessStatus !== 'Completed')
      .forEach((wo) => {
        fLayer.add(
          new Graphic({
            geometry: new Point({ longitude: wo.coordinates[1], latitude: wo.coordinates[0] + 0.00045 }),
            symbol: new TextSymbol({
              text: `★ ${wo.id}`,
              color: [255, 255, 255, 1],
              backgroundColor: [116, 21, 140, 0.92],
              font: { size: 8.5, weight: 'bold', family: 'Inter, sans-serif' },
            }),
          })
        );
      });

    // Draft Capture / As-Built Geometry
    if (draftPin) {
      gLayer.add(
        new Graphic({
          geometry: new Point({ longitude: draftPin[1], latitude: draftPin[0] }),
          symbol: new SimpleMarkerSymbol({
            style: 'circle',
            size: 14,
            color: hexRgba('#AD008B', 0.95),
            outline: { color: [255, 255, 255, 1], width: 2.5 },
          }),
        })
      );
    }

    if (draftPath.length > 0) {
      draftPath.forEach((p, idx) => {
        gLayer.add(
          new Graphic({
            geometry: new Point({ longitude: p[1], latitude: p[0] }),
            symbol: new SimpleMarkerSymbol({
              style: 'circle',
              size: idx === draftPath.length - 1 ? 11 : 8,
              color: hexRgba('#16A34A', 1),
              outline: { color: [255, 255, 255, 1], width: 2 },
            }),
          })
        );
      });
      if (draftPath.length >= 2) {
        gLayer.add(
          new Graphic({
            geometry: new Polyline({ paths: [draftPath.map(toLngLat)] }),
            symbol: new SimpleLineSymbol({ color: hexRgba('#16A34A', 0.95), width: 4 }),
          })
        );
      }
    }

    if (draftPolygon.length >= 3) {
      gLayer.add(
        new Graphic({
          geometry: new Polygon({ rings: [[...draftPolygon.map(toLngLat), toLngLat(draftPolygon[0])]] }),
          symbol: new SimpleFillSymbol({
            color: hexRgba('#16A34A', 0.22),
            outline: { color: hexRgba('#16A34A', 0.95), width: 2.5 },
          }),
        })
      );
    }

    // Current GPS Beacon & Accuracy Halo
    if (gpsPoint) {
      const pt = new Point({ longitude: gpsPoint[1], latitude: gpsPoint[0] });
      gLayer.add(
        new Graphic({
          geometry: new Circle({
            center: pt,
            radius: Math.max(12, gpsAccuracyM || 15),
            radiusUnit: 'meters',
          }),
          symbol: new SimpleFillSymbol({
            color: [37, 99, 235, 0.14],
            outline: { color: [37, 99, 235, 0.55], width: 1.2 },
          }),
        })
      );
      gLayer.add(
        new Graphic({
          geometry: pt,
          symbol: new SimpleMarkerSymbol({
            style: 'circle',
            size: 13,
            color: [37, 99, 235, 1],
            outline: { color: [255, 255, 255, 1], width: 3 },
          }),
        })
      );
    }
  }, [assets, workOrders, selectedAssetId, gpsPoint, gpsAccuracyM, visibleLayers, overlayRoutes, draftPin, draftPath, draftPolygon, currentZoom]);

  return (
    <div className="relative w-full h-full bg-[#E8EEF5] overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />
      {!isOnline && (
        <div className="absolute top-2 left-2 z-[400] bg-[#161C30]/90 text-amber-300 text-[10.5px] font-bold px-2.5 py-1 rounded-full border border-amber-400/30 shadow">
          Cached Offline Oman GIS Pack Active
        </div>
      )}
    </div>
  );
};
