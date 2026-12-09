interface SuggestedStationProps {
  title: string;
  imageUrl: string;
  onClick?: () => void;
}

const SuggestedStation = ({ title, imageUrl, onClick }: SuggestedStationProps) => (
  <button
    type="button"
    onClick={onClick}
    className="relative isolate flex flex-col w-auto min-w-[20em] h-28 md:h-48 m-5 justify-end text-left cursor-pointer transform-gpu hover:scale-105 ease-in-out rounded-2xl dark:ring-1 transition duration-300 ring-gray-700"
  >
    <img alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full rounded-2xl object-cover" src={imageUrl} />
    <div className="absolute inset-0 -z-10 bg-linear-to-t from-gray-900 via-gray-900/20 rounded-2xl" />
    <h3 className="text-gray-100 font-display text-2xl md:text-4xl font-bold w-full p-3 md:p-4">{title}</h3>
  </button>
);

export default SuggestedStation;
