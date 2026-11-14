import { Link, useNavigate } from 'react-router';
import { BiangMark } from '../components/BiangMark';
import { DishSearch } from '../components/DishSearch';
import { useDishes } from '../components/dishesContext';

/** S1 Home: the dish search, centered. */
export function HomePage() {
  const dishes = useDishes();
  const navigate = useNavigate();

  return (
    <main className="home">
      <header className="home__header">
        <h1 className="home__title">
          <Link to="/">
            <BiangMark />
            Best Biang Bang
          </Link>
        </h1>
        <p className="home__tagline">
          Find the best version of any dish in Berlin.
        </p>
        <DishSearch
          dishes={dishes.status === 'ready' ? dishes.data : []}
          status={dishes.status}
          onSelect={(dish) => navigate(`/dishes/${dish.id}`)}
        />
      </header>
    </main>
  );
}
