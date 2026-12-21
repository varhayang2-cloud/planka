import { useProtege } from '../garde';
import { useLangue } from '../i18n';
import Entete from '../components/Entete';

export default function Aide() {
  const { t } = useLangue();
  useProtege();

  const questions = [
    { question: t('aideQ1'), reponse: t('aideR1') },
    { question: t('aideQ2'), reponse: t('aideR2') },
    { question: t('aideQ3'), reponse: t('aideR3') },
  ];

  return (
    <div className="ecran sous-ecran">
      <Entete titre={t('aide')} retour="/vous" />

      <h2 className="section-titre">{t('questionsFrequentes')}</h2>

      <div className="liste-options">
        {questions.map((element) => (
          <details className="faq" key={element.question}>
            <summary className="faq-question">{element.question}</summary>
            <p className="faq-reponse">{element.reponse}</p>
          </details>
        ))}
      </div>

      <p className="pied-version">MboaChat 1.0 · {t('slogan')}</p>
    </div>
  );
}
