const React = require('react');

function Home({ message }) {
  return (
    <div className="row">
      <div className="col-12">
        <h1>{message}</h1>
      </div>
    </div>
  );
}

module.exports = Home;
