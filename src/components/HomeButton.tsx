import { Link } from 'react-router';
import HomeIcon from '../images/home.svg?react';

const HomeButton = () => (
  <Link
    to="/"
    aria-label="Home"
    className="fixed z-[999] rounded-full bg-blue-900 dark:bg-blue-200 p-1 w-8 md:p-2 md:w-10 lg:w-12 m-3 inline-block left-0 top-0"
  >
    <HomeIcon className="stroke-current text-blue-200 w-auto dark:text-blue-700" />
  </Link>
);

export default HomeButton;
