import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { GoogleMapsModule } from '@angular/google-maps';

type LatLngLiteral = google.maps.LatLngLiteral;

interface HeritagePoint {
  id: number;
  name: string;
  shortDescription: string;
  history: string;
  address: string;
  builtYear: number;
  photoUrl: string;
  location: LatLngLiteral;
  tags: string[];
}

interface HeritageEvent {
  id: number;
  title: string;
  description: string;
  pointIds: number[];
  startAt: string;
  durationMinutes: number;
  distanceKm: number;
  difficulty: 'Leve' | 'Moderado' | 'Intenso';
  reward: string;
}

interface VisitRecord {
  photoDataUrl: string;
  visitedAt: string;
}

const GOIANIA_CENTER: LatLngLiteral = {
  lat: -16.686908,
  lng: -49.264794
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    GoogleMapsModule,
    MatToolbarModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatListModule,
    MatDividerModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  readonly mapOptions: google.maps.MapOptions = {
    mapTypeControl: false,
    streetViewControl: false,
    fullscreenControl: false,
    zoomControl: true,
    styles: [
      {
        featureType: 'poi',
        elementType: 'labels.text',
        stylers: [{ visibility: 'off' }]
      },
      {
        featureType: 'poi.business',
        stylers: [{ visibility: 'off' }]
      },
      {
        featureType: 'road',
        elementType: 'geometry',
        stylers: [{ color: '#ffffff' }]
      },
      {
        featureType: 'road.arterial',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#263238' }]
      },
      {
        featureType: 'road.highway',
        elementType: 'geometry',
        stylers: [{ color: '#c5d7ff' }]
      },
      {
        featureType: 'road.highway',
        elementType: 'geometry.stroke',
        stylers: [{ color: '#98b2f3' }]
      },
      {
        featureType: 'administrative.land_parcel',
        stylers: [{ visibility: 'off' }]
      },
      {
        featureType: 'transit',
        stylers: [{ visibility: 'off' }]
      }
    ]
  };

  readonly mapCenter = signal<LatLngLiteral>(GOIANIA_CENTER);
  readonly mapZoom = signal(15);
  readonly userLocation = signal<LatLngLiteral | null>(null);
  readonly selectedPointId = signal<number | null>(null);
  readonly visitedRecords = signal<Record<number, VisitRecord>>({});
  readonly userMarkerOptions = this.createMarkerOptions('#1e3a8a', '#f8fafc', 46);

  private hasCenteredOnUser = false;

  readonly points = signal<HeritagePoint[]>([
    {
      id: 1,
      name: 'Monumento às Três Raças',
      shortDescription: 'Escultura símbolo da união indígena, europeia e africana.',
      history:
        'Inaugurado em 1968 por Neusa Moraes, o monumento celebra as três etnias formadoras da população goiana e tornou-se símbolo de Goiânia.',
      address: 'Praça Dr. Pedro Ludovico Teixeira, Setor Central',
      builtYear: 1968,
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/0/0d/Monumento_as_Tres_Racas_-_Goiania.jpg',
      location: { lat: -16.677133, lng: -49.253056 },
      tags: ['Arte pública', 'Identidade']
    },
    {
      id: 2,
      name: 'Museu Zoroastro Artiaga',
      shortDescription: 'Acervo com peças arqueológicas e memória da cultura goiana.',
      history:
        'Instalado em um edifício art déco de 1946, o museu guarda objetos indígenas, arte sacra, fotografias e documentos da formação de Goiânia.',
      address: 'Praça Cívica, Setor Central',
      builtYear: 1946,
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/d/d6/Museu_Zoroastro_Artiaga.jpg',
      location: { lat: -16.676095, lng: -49.253711 },
      tags: ['Art déco', 'Museu']
    },
    {
      id: 3,
      name: 'Teatro Goiânia',
      shortDescription: 'Palco histórico em estilo art déco com programação cultural intensa.',
      history:
        'Projetado em 1942 por Jorge Félix, o Teatro Goiânia foi o primeiro grande espaço cultural da capital e mantém sua fachada art déco preservada.',
      address: 'Avenida Tocantins, 504 - Setor Central',
      builtYear: 1942,
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/88/Teatro_Goi%C3%A2nia.jpg',
      location: { lat: -16.675011, lng: -49.256398 },
      tags: ['Art déco', 'Espaço cultural']
    },
    {
      id: 4,
      name: 'Coreto da Praça Universitária',
      shortDescription: 'Estrutura emblemática cercada por esculturas modernistas.',
      history:
        'O coreto foi revitalizado em 2010 e integra o conjunto da Praça Universitária, conhecida pelas esculturas ao ar livre que celebram a arte goiana.',
      address: 'Praça Universitária, Setor Leste Universitário',
      builtYear: 1970,
      photoUrl:
        'https://upload.wikimedia.org/wikipedia/commons/6/66/Pra%C3%A7a_Universit%C3%A1ria_-_Goi%C3%A2nia.jpg',
      location: { lat: -16.679841, lng: -49.244958 },
      tags: ['Arte urbana', 'Convivência']
    },
    {
      id: 5,
      name: 'Bosque dos Buritis',
      shortDescription: 'Parque com lagos, museu e trilhas em meio ao centro da cidade.',
      history:
        'Criado em 1941, o Bosque dos Buritis é a área verde mais antiga de Goiânia e abriga o Museu de Arte de Goiânia e o Monumento à Paz.',
      address: 'Rua 1, Setor Oeste',
      builtYear: 1941,
      photoUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/de/Bosque_dos_Buritis.jpg',
      location: { lat: -16.678689, lng: -49.26392 },
      tags: ['Patrimônio natural', 'Lazer']
    }
  ]);

  readonly events = signal<HeritageEvent[]>([
    {
      id: 1,
      title: 'Circuito Art Déco ao Anoitecer',
      description:
        'Caminhada guiada para conhecer os principais edifícios art déco iluminados do centro.',
      pointIds: [2, 3, 1],
      startAt: '2025-03-14T18:30:00-03:00',
      durationMinutes: 120,
      distanceKm: 2.4,
      difficulty: 'Leve',
      reward: 'Selo digital Guardião do Art Déco'
    },
    {
      id: 2,
      title: 'Rota Verde e Arte',
      description:
        'Percurso matinal conectando espaços culturais ao ar livre com histórias da cidade-jardim.',
      pointIds: [5, 4, 1],
      startAt: '2025-04-05T08:00:00-03:00',
      durationMinutes: 150,
      distanceKm: 3.1,
      difficulty: 'Moderado',
      reward: 'Adesivo colecionável Goiânia Verde'
    }
  ]);

  readonly pointsById = computed(() => {
    const entries = this.points().map((point) => [point.id, point] as const);
    return new Map(entries);
  });

  readonly selectedPoint = computed(() => {
    const id = this.selectedPointId();
    if (id === null) {
      return null;
    }
    return this.pointsById().get(id) ?? null;
  });

  readonly visitedCount = computed(() => Object.keys(this.visitedRecords()).length);

  constructor() {
    this.initializeGeolocation();
  }

  focusOnPoint(point: HeritagePoint): void {
    this.selectedPointId.set(point.id);
    this.mapCenter.set(point.location);
    this.mapZoom.set(17);
  }

  resetMap(): void {
    this.selectedPointId.set(null);
    this.mapCenter.set(this.userLocation() ?? GOIANIA_CENTER);
    this.mapZoom.set(14);
  }

  handlePhotoUpload(pointId: number, event: Event): void {
    if (typeof window === 'undefined' || typeof FileReader === 'undefined') {
      return;
    }

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        return;
      }

      this.visitedRecords.update((records) => ({
        ...records,
        [pointId]: {
          photoDataUrl: dataUrl,
          visitedAt: new Date().toISOString()
        }
      }));
    };

    reader.readAsDataURL(file);
    input.value = '';
  }

  formatVisitedAt(visitedAt: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short'
    }).format(new Date(visitedAt));
  }

  formatEventDate(dateIso: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateIso));
  }

  getEventPoints(event: HeritageEvent): HeritagePoint[] {
    const map = this.pointsById();
    return event.pointIds
      .map((id) => map.get(id))
      .filter((point): point is HeritagePoint => Boolean(point));
  }

  getPointMarker(point: HeritagePoint): google.maps.MarkerOptions {
    const visited = this.hasVisit(point.id);
    return this.createMarkerOptions(visited ? '#22c55e' : '#f97316', '#ffffff', visited ? 48 : 44);
  }

  hasVisit(pointId: number): boolean {
    return Boolean(this.visitedRecords()[pointId]);
  }

  visitFor(pointId: number): VisitRecord | null {
    return this.visitedRecords()[pointId] ?? null;
  }

  trackById(_index: number, item: { id: number }): number {
    return item.id;
  }

  private initializeGeolocation(): void {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const position: LatLngLiteral = {
          lat: coords.latitude,
          lng: coords.longitude
        };

        this.userLocation.set(position);

        if (!this.hasCenteredOnUser) {
          this.mapCenter.set(position);
          this.mapZoom.set(15);
          this.hasCenteredOnUser = true;
        }
      },
      () => {
        this.userLocation.set(null);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000 * 60,
        timeout: 10_000
      }
    );
  }

  private createMarkerOptions(
    color: string,
    innerColor: string,
    size: number
  ): google.maps.MarkerOptions {
    const iconUrl = this.createMarkerSvg(color, innerColor);

    if (typeof google !== 'undefined' && google.maps?.Size) {
      return {
        icon: {
          url: iconUrl,
          scaledSize: new google.maps.Size(size, size)
        }
      };
    }

    return {
      icon: {
        url: iconUrl
      }
    };
  }

  private createMarkerSvg(outerColor: string, innerColor: string): string {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><circle cx='32' cy='32' r='20' fill='${outerColor}'/><circle cx='32' cy='32' r='10' fill='${innerColor}'/></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }
}
