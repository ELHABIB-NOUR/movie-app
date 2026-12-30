export default function Moviecard({ title, imageurl, rating }) {
  return (
    <div>
      <img src={imageurl} alt={title} />
      <h2>{title}</h2>
      <p>{rating}</p>
    </div>
  );
}
