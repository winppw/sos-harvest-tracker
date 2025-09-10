import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
// Register required Ionicons to avoid runtime "Could not load icon" warnings
import { addIcons } from 'ionicons';
import {
  gridOutline,
  leafOutline,
  statsChartOutline,
  chevronBackOutline,
  chevronForwardOutline,
  calendarOutline,
} from 'ionicons/icons';

addIcons({
  'grid-outline': gridOutline,
  'leaf-outline': leafOutline,
  'stats-chart-outline': statsChartOutline,
  'chevron-back-outline': chevronBackOutline,
  'chevron-forward-outline': chevronForwardOutline,
  'calendar-outline': calendarOutline,
});

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
