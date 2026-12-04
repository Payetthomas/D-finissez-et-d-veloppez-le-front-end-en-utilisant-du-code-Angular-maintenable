import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Olympic } from '../models/olympic.model';
import { DataService } from './data.service';

const OLYMPICS: Olympic[] = [
  {
    id: 1,
    country: 'Italy',
    participations: [
      { id: 1, year: 2012, city: 'Londres', medalsCount: 28, athleteCount: 372 },
      { id: 2, year: 2016, city: 'Rio de Janeiro', medalsCount: 28, athleteCount: 375 },
    ],
  },
  {
    id: 2,
    country: 'Spain',
    participations: [{ id: 1, year: 2020, city: 'Tokyo', medalsCount: 17, athleteCount: 321 }],
  },
];

describe('DataService', () => {
  let service: DataService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DataService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should start in the loading state with no data', () => {
    expect(service.status()).toBe('loading');
    expect(service.olympics()).toEqual([]);
  });

  it('should load the data with a single request and store it in the signal', () => {
    service.load();
    http.expectOne('./assets/mock/olympic.json').flush(OLYMPICS);

    expect(service.status()).toBe('loaded');
    expect(service.olympics().length).toBe(2);
  });

  it('should switch to the error state when the request fails', () => {
    service.load();
    http.expectOne('./assets/mock/olympic.json').flush('Not found', { status: 404, statusText: 'Not Found' });

    expect(service.status()).toBe('error');
  });

  it('should compute totals and the number of Olympic Games', () => {
    expect(service.getTotalMedals(OLYMPICS[0])).toBe(56);
    expect(service.getTotalAthletes(OLYMPICS[0])).toBe(747);
    expect(service.getNumberOfJOs(OLYMPICS)).toBe(3);
  });
});
