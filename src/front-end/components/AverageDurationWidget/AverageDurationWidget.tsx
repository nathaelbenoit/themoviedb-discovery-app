import './AverageDurationWidget.css';

export type AverageDurationWidgetState =
  | 'loading'
  | 'success'
  | 'empty'
  | 'error';

type AverageDurationWidgetProps = {
  state: AverageDurationWidgetState;
  averageDuration?: number | null;
};

export default function AverageDurationWidget({
  state,
  averageDuration,
}: AverageDurationWidgetProps) {
  const hasDuration = state === 'success' && averageDuration != null;

  return (
    <article className="average-duration-widget" aria-label="Durée moyenne">
      <p className="average-duration-widget__label">Durée moyenne</p>
      {state === 'loading' && (
        <p className="average-duration-widget__status" role="status">
          Chargement de la durée moyenne...
        </p>
      )}
      {state === 'error' && (
        <p className="average-duration-widget__status" role="alert">
          Impossible de récupérer la durée moyenne.
        </p>
      )}
      {state === 'empty' && (
        <p className="average-duration-widget__status">
          Aucune durée disponible.
        </p>
      )}
      {hasDuration && (
        <p className="average-duration-widget__value">
          {averageDuration.toLocaleString('fr-FR')} min
        </p>
      )}
    </article>
  );
}
