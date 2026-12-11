import { Link } from 'react-router';
import { useI18n } from '../i18n';
import HomeIcon from '../images/home.svg?react';

const HomeButton = () => {
  const { t } = useI18n();
  return (
    <Link
      to="/"
      aria-label={t('home.label')}
      className="fixed z-[999] rounded-full bg-blue-900 dark:bg-blue-200 p-1 w-8 md:p-2 md:w-10 lg:w-12 m-3 inline-block left-0 top-0"
    >
      <HomeIcon className="stroke-current text-blue-200 w-auto dark:text-blue-700" />
    </Link>
  );
};

export default HomeButton;
