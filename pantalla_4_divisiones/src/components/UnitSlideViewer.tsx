import React from 'react';
import type { UnitSlide } from '../context/DivisionesContext';
import { Btn633SlideViewer } from './Btn633SlideViewer';
import { CazadoresSlideViewer } from './CazadoresSlideViewer';
import { SextaBrigadaSlideViewer } from './SextaBrigadaSlideViewer';
import { CiaInstApTec3SlideViewer } from './CiaInstApTec3SlideViewer';

export interface UnitSlideViewerProps {
  slides?: UnitSlide[];
  unitName?: string;
  unitId?: string;
  unitSede?: string;
  unitEscudo?: string;
  onClose?: () => void;
}

export const UnitSlideViewer: React.FC<UnitSlideViewerProps> = (props) => {
  const normName = (props.unitName || '').toLowerCase();
  const normId = (props.unitId || '').toLowerCase();

  // Detección de la Compañía de Instrucción y Apoyo Técnico N° 3 («Tte Williams Leyva Cárdenas»)
  const isCiaInstApTec =
    normId.includes('instrucc') ||
    normId.includes('apoyo-tecnico') ||
    normId.includes('apoyo-técnico') ||
    normId.includes('cia-inst') ||
    normName.includes('instrucción de apoyo técnico') ||
    normName.includes('instruccion de apoyo tecnico') ||
    normName.includes('instrucción de apoyo') ||
    normName.includes('apoyo técnico') ||
    normName.includes('apoyo tecnico') ||
    normName.includes('centro de instruccion') ||
    normName.includes('centro de instrucción') ||
    normName.includes('cia inst') ||
    normName.includes('williams leyva');

  if (isCiaInstApTec) {
    return <CiaInstApTec3SlideViewer {...props} />;
  }

  // Detección de Agrupamiento Antitanque «Cazadores» N° 3
  const isCazadores =
    normName.includes('cazadores') ||
    normName.includes('antitanque') ||
    normId.includes('cazadores') ||
    normId.includes('agrup-antitanque-3') ||
    normId.includes('antitanque');

  if (isCazadores) {
    return <CazadoresSlideViewer {...props} />;
  }

  // Detección de la 6ª Brigada Blindada
  const isSextaBlindada =
    normId === '6-brig-blind' ||
    normId.includes('6-brig-blind') ||
    normName.includes('6ª brigada blindada') ||
    normName.includes('6a brigada blindada') ||
    normName.includes('sexta brigada blindada') ||
    (normName.includes('blindada') && (normName.includes('6') || normName.includes('sexta')));

  if (isSextaBlindada) {
    return <SextaBrigadaSlideViewer {...props} />;
  }

  // Por defecto (Batallón de Infantería de Selva de Protección de la Amazonía N° 633):
  return <Btn633SlideViewer {...props} />;
};
