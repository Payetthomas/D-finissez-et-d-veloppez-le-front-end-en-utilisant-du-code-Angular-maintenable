import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { Olympic } from '../models/olympic.model';
import { catchError, map, of, Subject, switchMap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

export type LoadingStatus = 'loading' | 'loaded' | 'error';

interface OlympicsState {
  status: LoadingStatus;
  data: Olympic[];
}

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private readonly http = inject(HttpClient);
  private readonly olympicUrl = './assets/mock/olympic.json';

  private readonly loadRequested = new Subject<void>();

  private readonly state = toSignal(
    this.loadRequested.pipe(
      switchMap(() =>
        this.http.get<Olympic[]>(this.olympicUrl).pipe(
          map((data): OlympicsState => ({ status: 'loaded', data })),
          catchError(() => of<OlympicsState>({ status: 'error', data: [] }))
        )
      )
    ),
    { initialValue: { status: 'loading', data: [] } as OlympicsState }
  );

  readonly olympics = computed(() => this.state().data);
  readonly status = computed(() => this.state().status);

  load(): void {
    this.loadRequested.next();
  }

  getTotalMedals(olympic: Olympic): number {
    return olympic.participations.reduce((total, p) => total + p.medalsCount, 0);
  }

  getTotalAthletes(olympic: Olympic): number {
    return olympic.participations.reduce((total, p) => total + p.athleteCount, 0);
  }

  getNumberOfJOs(olympics: Olympic[]): number {
    const years = olympics.flatMap((olympic) => olympic.participations.map((p) => p.year));
    return new Set(years).size;
  }
}
