import { MutableRefObject } from 'react';
import * as THREE from 'three';
import { Map3DId, StudioBackdropId, TimeOfDayId } from '../../data/maps3d';
import { GrandLobbyMap } from './GrandLobbyMap';
import { PhuocHaiBeachMap } from './PhuocHaiBeachMap';
import { TanDinhChurchMap } from './TanDinhChurchMap';
import { Apartment42Map } from './Apartment42Map';
import { HanoiTrainStreetMap } from './HanoiTrainStreetMap';
import { GoldenBridgeMap } from './GoldenBridgeMap';
import { CaiRangMarketMap } from './CaiRangMarketMap';
import { NotreDameNoelMap } from './NotreDameNoelMap';
import { PostOfficeDiamondMap } from './PostOfficeDiamondMap';
import { MetroLine1Map } from './MetroLine1Map';
import { NoelStreetMap } from './NoelStreetMap';
import { AncientTempleMap } from './AncientTempleMap';
import { HoiAnAncientMap } from './HoiAnAncientMap';
import { FootballStadiumMap } from './FootballStadiumMap';
import { DaLatPineHillMap } from './DaLatPineHillMap';
import { KoreanStudioMap } from './KoreanStudioMap';

interface DioramaMapRegistryProps {
  mapId: Map3DId;
  studioBackdropId: StudioBackdropId;
  timeOfDay: TimeOfDayId;
  characterPosRef: MutableRefObject<THREE.Vector3>;
  mapOnlineCounts: Partial<Record<Map3DId, number>>;
  onEnterPortal: (targetMapId: Map3DId) => void;
}

export function DioramaMapRegistry({
  mapId,
  studioBackdropId,
  timeOfDay,
  characterPosRef,
  mapOnlineCounts,
  onEnterPortal,
}: DioramaMapRegistryProps) {
  switch (mapId) {
    case 'lobby':
      return (
        <GrandLobbyMap
          timeOfDay={timeOfDay}
          characterPosRef={characterPosRef}
          mapOnlineCounts={mapOnlineCounts}
          onEnterPortal={onEnterPortal}
        />
      );
    case 'phuoc-hai-beach':
      return <PhuocHaiBeachMap timeOfDay={timeOfDay} />;
    case 'tan-dinh-church':
      return <TanDinhChurchMap timeOfDay={timeOfDay} />;
    case 'apartment-42':
      return <Apartment42Map timeOfDay={timeOfDay} />;
    case 'hanoi-train-street':
      return <HanoiTrainStreetMap timeOfDay={timeOfDay} />;
    case 'golden-bridge':
      return <GoldenBridgeMap timeOfDay={timeOfDay} />;
    case 'cai-rang-market':
      return <CaiRangMarketMap timeOfDay={timeOfDay} />;
    case 'notre-dame-noel':
      return <NotreDameNoelMap />;
    case 'post-office-diamond':
      return <PostOfficeDiamondMap />;
    case 'metro-line-1':
      return <MetroLine1Map />;
    case 'noel2026':
      return <NoelStreetMap />;
    case 'temple':
      return <AncientTempleMap />;
    case 'hoian':
      return <HoiAnAncientMap />;
    case 'stadium':
      return <FootballStadiumMap characterPosRef={characterPosRef} />;
    case 'dalat':
      return <DaLatPineHillMap />;
    case 'studio':
      return <KoreanStudioMap backdropId={studioBackdropId} />;
  }
}
