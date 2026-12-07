'use client';

import { useEffect, useState } from 'react';
import { kstDate } from '@/app/lib/date';
import styles from './WeatherCard.module.scss';

interface WeatherData {
  date: string;
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  description: string;
  icon: string;
}

interface WeatherCardProps {
  city: string; // 도까지 붙은 지역명 (예: 강원도 고성군)
}

export function WeatherCard({ city }: WeatherCardProps) {
  // 페이지를 오래 열어 둬도 날짜가 넘어가도록 렌더마다 계산 (한국 시간 기준)
  const today = kstDate();
  const maxDate = kstDate(4);
  const [picked, setPicked] = useState(today);
  const date = picked < today ? today : picked;
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetch(`/api/weather?city=${encodeURIComponent(city)}&date=${date}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setWeather(data);
        setLoading(false);
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        setError(e.message);
        setLoading(false);
      });
    return () => controller.abort();
  }, [city, date]);

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <span className={styles.label}>날씨</span>
        <input
          type="date"
          className={styles.datePicker}
          value={date}
          min={today}
          max={maxDate}
          onChange={(e) => e.target.value && setPicked(e.target.value)}
        />
      </div>

      {loading && <p className={styles.status}>날씨 불러오는 중...</p>}
      {error && <p className={styles.statusError}>{error}</p>}

      {!loading && !error && weather && (
        <div className={styles.body}>
          <div className={styles.main}>
            <img
              src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
              alt={weather.description}
              className={styles.icon}
            />
            <div>
              <p className={styles.temp}>{weather.temp}°</p>
              <p className={styles.desc}>{weather.description}</p>
            </div>
          </div>
          <div className={styles.details}>
            <span>최고 {weather.temp_max}°</span>
            <span>최저 {weather.temp_min}°</span>
            <span>습도 {weather.humidity}%</span>
            <span>체감 {weather.feels_like}°</span>
          </div>
        </div>
      )}
    </div>
  );
}
