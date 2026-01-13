import { useEffect, useState } from "react"
import "./App.css"

type Card = {
  id: string
  imageUrl: string
  title: string
  clicked: boolean
}

function App() {
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(0)
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)


async function loadPokemon() {
   setLoading(true)
  const limit = 14
  const maxPokemon = 1300
  const offset = Math.floor(Math.random() * (maxPokemon - limit))

  const listRes = await fetch(
    `https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`
  )
  const listData = await listRes.json()

  const pokemonCards: Card[] = await Promise.all(
    listData.results.map(async (pokemon: any) => {
      const pokeRes = await fetch(pokemon.url)
      const pokeData = await pokeRes.json()

      return {
        id: pokemon.name,
        title: pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1),
        imageUrl: pokeData.sprites.front_default,
        clicked: false,
      }
    })
  )

  setCards(pokemonCards)
  setLoading(false)
}

useEffect(() => {
 loadPokemon()
}, [])



  function shuffle(array: Card[]) {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  } // AI was used to generate this shuffle function

function handleCardClick(id: string) {
  setCards(prevCards => {
    const clickedCard = prevCards.find(card => card.id === id)!


    if (clickedCard.clicked) {
      setScore(0)
      loadPokemon()
      const resetCards = prevCards.map(card => ({
        ...card,
        clicked: false,
      }))
      return shuffle(resetCards)
    }
    const updated = prevCards.map(card =>
      card.id === id ? { ...card, clicked: true } : card
    )
    const newScore = score + 1
    setScore(newScore)
    setBestScore(prev => Math.max(prev, newScore))
    return shuffle(updated)
  })
}


  return (
    <div className="app">
      <h1>Memory Card</h1>
      <p>Score: {score}</p>
      <p>Best Score: {bestScore}</p>

{loading ? (
  <p>Loading Pokémon...</p>
) : (
      <div className="grid">
        {cards.map(card => (
          <div
            key={card.id}
            className="card"
            onClick={() => handleCardClick(card.id)}
          >
            <img src={card.imageUrl} alt={card.title} />
            <p>{card.title}</p>
          </div>
        ))}
      </div>
      )}
    </div>
  )
}

export default App
