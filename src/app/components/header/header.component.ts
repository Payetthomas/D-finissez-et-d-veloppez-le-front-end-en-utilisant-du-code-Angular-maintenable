import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Indicator } from '../../models/indicator.model';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
})
export class HeaderComponent {
  title = input<string>('');
  indicators = input<Indicator[]>([]);
}