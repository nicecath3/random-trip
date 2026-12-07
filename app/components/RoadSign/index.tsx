import { Icon } from '@/app/components/Icon';
import styles from './RoadSign.module.scss';

export type SignTone = 'blank' | 'route' | 'tour';

interface RoadSignProps {
  tone: SignTone;
  name: string;
  sub?: string;
  /** 룰렛이 도는 중: 이름이 바뀔 때마다 넘어가는 연출 */
  flipping?: boolean;
  /** 버튼이 사라질 때 포커스를 옮겨 둘 제목 */
  headingRef?: React.Ref<HTMLHeadingElement>;
  children?: React.ReactNode;
}

/**
 * 도로 표지판 패널.
 * 흰 판(blank) = 아직 출발 전, 흰 판(route) = 도를 고르거나 뽑는 중, 파란 판(tour) = 뽑힌 최종 목적지
 */
export function RoadSign({ tone, name, sub, flipping = false, headingRef, children }: RoadSignProps) {
  return (
    <section className={`${styles.sign} ${styles[tone]} ${flipping ? styles.flipping : ''}`}>
      <div className={styles.face}>
        {tone === 'tour' && (
          <span className={styles.pictogram}>
            <Icon name="pin" />
          </span>
        )}
        <h2 className={styles.title} ref={headingRef} tabIndex={-1}>
          <span key={name} className={styles.name}>{name}</span>
          {sub && <span className={styles.sub}>{sub}</span>}
        </h2>
      </div>
      {children && <div className={styles.foot}>{children}</div>}
    </section>
  );
}
