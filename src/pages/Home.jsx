import Homepage from '../components/Homepage';

// FEAT-007 (ADR-008): / renders the promoted homepage. The pre-FEAT-007 homepage is archived in
// archive/homepage-v1/ (not built, not routed). The wrapper classes are the ones the homepage was reviewed with.
const Home = () => (
  <div className="space-y-20 pb-4 sm:space-y-28">
    <Homepage />
  </div>
);

export default Home;
