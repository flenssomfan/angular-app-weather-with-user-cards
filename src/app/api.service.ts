import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map, switchMap, Observable, of, catchError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  getUsersWithWeather(): Observable<any[]> {
    return this.http.get<any>('https://randomuser.me/api/?results=10').pipe(
      map(res => res.results),
      switchMap((users: any[]) => {
        const requests = users.map(user => {
          const lat = user.location.coordinates.latitude;
          const lon = user.location.coordinates.longitude;
          const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_min,temperature_2m_max,weathercode&timezone=auto`;

          return this.http.get<any>(weatherUrl).pipe(
            map(weather => ({ user, weather })),
            // ВАЖНО: Если погода не загрузилась (ошибка 429), возвращаем юзера без погоды
            catchError(() => of({ user, weather: null }))
          );
        });
        return forkJoin(requests);
      })
    );
  }
}