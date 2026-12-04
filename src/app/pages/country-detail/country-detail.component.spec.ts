import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { Olympic } from '../../models/olympic.model';
import { DataService, LoadingStatus } from '../../services/data.service';
import { CountryDetailComponent } from './country-detail.component';

const ITALY: Olympic = {
  id: 1,
  country: 'Italy',
  participations: [
    { id: 1, year: 2012, city: 'Londres', medalsCount: 28, athleteCount: 372 },
    { id: 2, year: 2016, city: 'Rio de Janeiro', medalsCount: 28, athleteCount: 375 },
  ],
};

describe('CountryDetailComponent', () => {
  let fixture: ComponentFixture<CountryDetailComponent>;
  let component: CountryDetailComponent;
  let router: Router;
  const olympics = signal<Olympic[]>([]);
  const status = signal<LoadingStatus>('loading');
  const dataService = {
    olympics,
    status,
    getTotalMedals: () => 56,
    getTotalAthletes: () => 747,
  };

  async function setup(id: string): Promise<void> {
    await TestBed.configureTestingModule({
      declarations: [CountryDetailComponent],
      providers: [
        provideRouter([]),
        { provide: DataService, useValue: dataService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id }) } } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    router = TestBed.inject(Router);
    spyOn(router, 'navigate');
    fixture = TestBed.createComponent(CountryDetailComponent);
    component = fixture.componentInstance;
  }

  beforeEach(() => {
    olympics.set([]);
    status.set('loading');
  });

  it('should display the key figures of the country', async () => {
    await setup('1');
    olympics.set([ITALY]);
    status.set('loaded');
    fixture.detectChanges();

    expect(component.title()).toBe('Italy');
    expect(component.years()).toEqual([2012, 2016]);
    expect(component.medals()).toEqual([28, 28]);
    expect(component.indicators().map((indicator) => indicator.value)).toEqual([2, 56, 747]);
  });

  it('should not redirect while the data is loading', async () => {
    await setup('abc');
    fixture.detectChanges();

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should redirect to not-found when the country does not exist', async () => {
    await setup('abc');
    olympics.set([ITALY]);
    status.set('loaded');
    fixture.detectChanges();

    expect(router.navigate).toHaveBeenCalledWith(['/not-found']);
  });
});
