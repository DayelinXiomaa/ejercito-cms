export interface MinimalTimelineEvent {
  id: number;
  displayDate?: string;
  month?: string;
  year: number;
}

const MONTH_MAP_EN: Record<string, string> = {
  enero: 'January',
  febrero: 'February',
  marzo: 'March',
  abril: 'April',
  mayo: 'May',
  junio: 'June',
  julio: 'July',
  agosto: 'August',
  septiembre: 'September',
  setiembre: 'September',
  octubre: 'October',
  noviembre: 'November',
  diciembre: 'December',
  actualidad: 'Present',
};

const MONTH_MAP_QU: Record<string, string> = {
  enero: 'Qhulla',
  febrero: 'Hatun',
  marzo: 'Pawqar',
  abril: 'Ayriway',
  mayo: 'Aymuray',
  junio: 'Inti Raymi',
  julio: 'Anta Sitwa',
  agosto: 'Qhapaq Sitwa',
  septiembre: 'Tarpuy',
  setiembre: 'Tarpuy',
  octubre: 'Kantaray',
  noviembre: "Ayamarq'a",
  diciembre: 'Qhapaq Raymi',
  actualidad: 'Kunan',
};

export function formatDateBadge(event: MinimalTimelineEvent, lang: string): string {
  if (event.id === 0 || (event.displayDate && event.displayDate.includes('1200'))) {
    if (lang === 'en') return '1200 BC – Present';
    if (lang === 'qu') return '1200 a.C. – Kunan';
    return '1200 a.C. – Actualidad';
  }

  if (event.displayDate) {
    if (lang === 'en') {
      return event.displayDate
        .replace(/a\.C\./g, 'BC')
        .replace(/d\.C\./g, 'AD')
        .replace(/Enero/gi, 'January')
        .replace(/Febrero/gi, 'February')
        .replace(/Marzo/gi, 'March')
        .replace(/Abril/gi, 'April')
        .replace(/Mayo/gi, 'May')
        .replace(/Junio/gi, 'June')
        .replace(/Julio/gi, 'July')
        .replace(/Agosto/gi, 'August')
        .replace(/Septiembre|Setiembre/gi, 'September')
        .replace(/Octubre/gi, 'October')
        .replace(/Noviembre/gi, 'November')
        .replace(/Diciembre/gi, 'December')
        .replace(/Actualidad/gi, 'Present');
    }
    if (lang === 'qu') {
      return event.displayDate
        .replace(/a\.C\./g, 'ñ.C.')
        .replace(/Enero/gi, 'Qhulla')
        .replace(/Febrero/gi, 'Hatun')
        .replace(/Marzo/gi, 'Pawqar')
        .replace(/Abril/gi, 'Ayriway')
        .replace(/Mayo/gi, 'Aymuray')
        .replace(/Junio/gi, 'Inti Raymi')
        .replace(/Julio/gi, 'Anta Sitwa')
        .replace(/Agosto/gi, 'Qhapaq Sitwa')
        .replace(/Septiembre|Setiembre/gi, 'Tarpuy')
        .replace(/Octubre/gi, 'Kantaray')
        .replace(/Noviembre/gi, "Ayamarq'a")
        .replace(/Diciembre/gi, 'Qhapaq Raymi')
        .replace(/Actualidad/gi, 'Kunan');
    }
    return event.displayDate;
  }

  const rawMonth = (event.month || '').trim().toLowerCase();
  let m = event.month;
  if (lang === 'en' && MONTH_MAP_EN[rawMonth]) {
    m = MONTH_MAP_EN[rawMonth];
  } else if (lang === 'qu' && MONTH_MAP_QU[rawMonth]) {
    m = MONTH_MAP_QU[rawMonth];
  }

  if (m) {
    return `${m} ${event.year}`;
  }

  if (event.year < 0) {
    return lang === 'en' ? `${Math.abs(event.year)} BC` : `${Math.abs(event.year)} a.C.`;
  }

  return String(event.year);
}

export function formatCategory(cat: string, lang: string): string {
  if (!cat) return '';
  const c = cat.toUpperCase().trim();
  if (lang === 'en') {
    if (c === 'HISTORIA MILITAR') return 'MILITARY HISTORY';
    if (c === 'INDEPENDENCIA') return 'INDEPENDENCE';
    if (c === 'REPÚBLICA' || c === 'REPUBLICA') return 'REPUBLIC';
    if (c === 'CONFLICTOS' || c === 'CONFLICTO') return 'CONFLICTS';
    if (c === 'GUERRA DEL PACÍFICO' || c === 'GUERRA DEL PACIFICO') return 'WAR OF THE PACIFIC';
    if (c === 'SIGLO XX INICIAL') return 'EARLY 20TH CENTURY';
    if (c === 'MODERNIZACIÓN' || c === 'MODERNIZACION') return 'MODERNIZATION';
    if (c === 'PACIFICACIÓN Y CENEPA' || c === 'PACIFICACION Y CENEPA') return 'PACIFICATION & CENEPA';
    if (c === 'SIGLO XXI') return '21ST CENTURY';
    if (c === 'ACTUALIDAD') return 'PRESENT';
    if (c === 'PACIFICACIÓN' || c === 'PACIFICACION') return 'PACIFICATION';
    if (c === 'CRONOLOGÍA' || c === 'CRONOLOGIA') return 'CHRONOLOGY';
    if (c === 'INSTITUCIONAL') return 'INSTITUTIONAL';
  } else if (lang === 'qu') {
    if (c === 'HISTORIA MILITAR') return 'AWQAQ WIÑAY KAWSAY';
    if (c === 'INDEPENDENCIA') return 'QASIKAY';
    if (c === 'REPÚBLICA' || c === 'REPUBLICA') return 'REPÚBLICA';
    if (c === 'CONFLICTOS' || c === 'CONFLICTO') return 'MAQANAKUYKUNA';
    if (c === 'GUERRA DEL PACÍFICO' || c === 'GUERRA DEL PACIFICO') return 'PACÍFICO MAQANAKUY';
    if (c === 'SIGLO XX INICIAL') return 'XX PACHAKWATA QALLARIY';
    if (c === 'MODERNIZACIÓN' || c === 'MODERNIZACION') return 'MUSUQYACHIY';
    if (c === 'PACIFICACIÓN Y CENEPA' || c === 'PACIFICACION Y CENEPA') return 'QASIKAY HINALLATAQ CENEPA';
    if (c === 'SIGLO XXI') return 'XXI PACHAKWATA';
    if (c === 'ACTUALIDAD') return 'KUNAN';
    if (c === 'PACIFICACIÓN' || c === 'PACIFICACION') return 'QASIKAY';
    if (c === 'CRONOLOGÍA' || c === 'CRONOLOGIA') return 'PACHAKUTI ÑAN';
    if (c === 'INSTITUCIONAL') return 'WASI';
  }
  return cat;
}

export function formatHero(hero: string, lang: string): string {
  if (!hero) return '';
  const h = hero.trim();
  if (h === 'Ejército del Perú' || h === 'Ejercito del Peru') {
    if (lang === 'en') return 'Peruvian Army';
    if (lang === 'qu') return 'Piruw Awqaq';
  }
  return hero;
}

export function formatLocation(loc: string, lang: string): string {
  if (!loc) return '';
  const l = loc.trim();
  if (l === 'Perú' || l === 'Peru') {
    if (lang === 'en') return 'Peru';
    if (lang === 'qu') return 'Piruw';
  }
  return loc;
}
