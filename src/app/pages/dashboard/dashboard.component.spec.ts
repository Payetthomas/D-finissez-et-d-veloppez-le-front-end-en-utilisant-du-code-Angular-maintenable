import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Olympic } from '../../models/olympic.model';
import { DataService, LoadingStatus } from '../../services/data.service';
import { DashboardComponent } from './dashboard.component';

const OLYMPICS: Olympic[] = [
  {
    id: 1,
    country: 'Italy',
    participations: [{ id: 1, year: 2012, city: 'Londres', medalsCount: 28, athleteCount: 372 }],
  },
];

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;
  const olympics = signal<Olympic[]>([]);
  const status = signal<LoadingStatus>('loading');
  const dataService = {
    olympics,
    status,
    load: jasmine.createSpy('load'),
    getTotalMedals: () => 28,
    getNumberOfJOs: () => 1,
  };

  beforeEach(async () => {
    olympics.set([]);
    status.set('loading');
    dataService.load.calls.reset();

    await TestBed.configureTestingModule({
      declarations: [DashboardComponent],
      providers: [provideRouter([]), { provide: DataService, useValue: dataService }],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
  });

  it('should show no indicator while loading', () => {
    fixture.detectChanges();

    expect(component.indicators()).toEqual([]);
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role="status"]')?.textContent).toContain('Loading data');
  });

  it('should build the indicators and the country list once loaded', () => {
    olympics.set(OLYMPICS);
    status.set('loaded');
    fixture.detectChanges();

    expect(component.indicators()).toEqual([
      { label: 'Number of countries', value: 1 },
      { label: 'Number of JOs', value: 1 },
    ]);
    expect(component.summaries()).toEqual([{ id: 1, country: 'Italy', medals: 28 }]);
  });

  it('should navigate to the country page with its id', () => {
    olympics.set(OLYMPICS);
    status.set('loaded');
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    component.onCountrySelected(0);

    expect(router.navigate).toHaveBeenCalledWith(['country', 1]);
  });

  it('should display a clear message and reload on "Try again"', () => {
    status.set('error');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role="alert"]')?.textContent).toContain('Unable to load the Olympic data');
    element.querySelector('button')?.click();
    expect(dataService.load).toHaveBeenCalledTimes(1);
  });
});
