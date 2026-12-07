import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { ArrowLeft, Plus, Trash2, Send, Save, CheckCircle, ClipboardList } from 'lucide-react';
import Navbar from './Navbar';
import './ListGenerator.css';

const createEmptyPlayer = () => ({
  id: Date.now() + Math.random(),
  talla: 'M',
  nombre: '',
  numero: '',
  pantaloneta: 'Sí',
});

const ListGenerator = ({ isAdmin = false }) => {
  const { productId } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [designMode, setDesignMode] = useState(productId ? 'catalog' : 'custom');
  const [selectedCatalogId, setSelectedCatalogId] = useState(productId || '');
  const [customDesign, setCustomDesign] = useState('');

  const [clientName, setClientName] = useState('');
  const [teamName, setTeamName] = useState('');

  const [players, setPlayers] = useState([createEmptyPlayer()]);
  const [activePlayerId, setActivePlayerId] = useState(players[0].id);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);

    if (productId) {
      setDesignMode('catalog');
      setSelectedCatalogId(productId);
      const fetchProduct = async () => {
        const { data } = await supabase
          .from('products')
          .select('*')
          .eq('id', productId)
          .single();
        if (data) setProduct(data);
      };
      fetchProduct();
    } else {
      setProduct(null);
      const fetchCatalog = async () => {
        const { data } = await supabase
          .from('products')
          .select('id, name, code')
          .order('name', { ascending: true });
        if (data) setCatalogProducts(data);
      };
      fetchCatalog();
    }
  }, [productId]);

  const addRow = () => {
    const newPlayer = createEmptyPlayer();
    setPlayers([...players, newPlayer]);
    setActivePlayerId(newPlayer.id);
  };

  const removeRow = (id) => {
    if (players.length > 1) {
      setPlayers(players.filter((p) => p.id !== id));
    }
  };

  const updatePlayer = (id, field, value) => {
    setPlayers(players.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const resetForm = () => {
    const first = createEmptyPlayer();
    setClientName('');
    setTeamName('');
    setCustomDesign('');
    if (!productId) {
      setSelectedCatalogId('');
      setDesignMode('custom');
    }
    setPlayers([first]);
    setActivePlayerId(first.id);
    setSuccess(false);
  };

  const handleSubmit = async () => {
    if (!clientName.trim() || !teamName.trim()) {
      alert('Por favor completa el nombre de contacto y el nombre del equipo.');
      return;
    }

    const validPlayers = players.filter(
      (p) => p.nombre.trim() !== '' || p.numero.trim() !== ''
    );
    if (validPlayers.length === 0) {
      alert('Por favor agrega al menos un jugador a la lista.');
      return;
    }

    const finalDesignId =
      productId
        ? Number(productId)
        : designMode === 'catalog' && selectedCatalogId
          ? Number(selectedCatalogId)
          : null;

    const cleanData = validPlayers.map(({ id, ...rest }) => rest);

    if (!finalDesignId && customDesign.trim()) {
      cleanData.push({
        _meta: true,
        custom_design: customDesign.trim(),
      });
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('team_lists').insert([
        {
          client_name: clientName.trim(),
          team_name: teamName.trim(),
          design_id: finalDesignId,
          players_data: cleanData,
        },
      ]);

      if (error) throw error;

      setSuccess(true);

      if (!isAdmin) {
        const chosenDesignName =
          product?.name ||
          catalogProducts.find((p) => String(p.id) === String(selectedCatalogId))?.name ||
          customDesign.trim();

        const designPart = chosenDesignName ? ` (Diseño: ${chosenDesignName})` : '';
        const message = `Hola ESMA Sportwear, acabo de enviar la lista de jugadores para mi equipo: *${teamName.trim()}*${designPart}.`;
        const encodedMsg = encodeURIComponent(message);

        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        const whatsappUrl = isMobile
          ? `https://wa.me/51943396733?text=${encodedMsg}`
          : `https://web.whatsapp.com/send/?phone=51943396733&text=${encodedMsg}`;

        window.open(whatsappUrl, '_blank');
      }
    } catch (err) {
      console.error(err);
      alert('Hubo un error al guardar la lista. Por favor intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    if (isAdmin) {
      return (
        <div className="admin-page">
          <div className="generator-card" style={{ textAlign: 'center', maxWidth: '520px', margin: '2rem auto' }}>
            <CheckCircle size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
            <h2 style={{ color: 'var(--primary)', marginBottom: '0.75rem' }}>¡Lista Guardada!</h2>
            <p style={{ marginBottom: '2rem', color: '#aaa' }}>
              La lista del equipo <strong>{teamName}</strong> ya quedó registrada en{' '}
              <strong>Listas de Equipos</strong>.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                className="btn btn-solid-primary"
                style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
                onClick={() => navigate('/admin/lists')}
              >
                <ClipboardList size={18} /> Ver Listas de Equipos
              </button>
              <button className="btn btn-outline" onClick={resetForm}>
                Crear otra lista
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <>
        <Navbar />
        <div className="list-generator-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="generator-card" style={{ textAlign: 'center', maxWidth: '500px' }}>
            <h2 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>¡Lista Enviada con Éxito!</h2>
            <p style={{ marginBottom: '2rem', color: '#888' }}>
              Hemos recibido la lista de jugadores para el equipo <strong>{teamName}</strong>.
              Nos pondremos en contacto contigo muy pronto.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-solid-primary" onClick={() => navigate('/')}>
                Volver al Inicio
              </button>
              <button className="btn btn-outline" onClick={resetForm}>
                Enviar otra lista
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  const content = (
    <div className={isAdmin ? 'list-generator-admin' : 'list-generator-page'}>
      <div className={isAdmin ? '' : 'container'}>
        <div className="generator-header">
          <div>
            <h2 style={{ marginBottom: '0.5rem' }}>
              {isAdmin ? 'ARMAR NUEVA LISTA' : 'CREAR LISTA DE JUGADORES'}
            </h2>
            {product ? (
              <p style={{ color: '#888' }}>
                Diseño seleccionado: <strong>{product.name}</strong>
              </p>
            ) : (
              <p style={{ color: '#888' }}>
                {isAdmin
                  ? 'Crea una lista directamente y guárdala en Listas de Equipos.'
                  : 'Escribe el diseño que deseas o elige uno del catálogo y completa tus jugadores.'}
              </p>
            )}
          </div>
          {isAdmin ? (
            <button
              className="btn btn-outline"
              onClick={() => navigate('/admin/lists')}
              style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
            >
              <ClipboardList size={18} /> Ver Listas
            </button>
          ) : (
            <button
              className="btn btn-outline"
              onClick={() => navigate('/')}
              style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
            >
              <ArrowLeft size={18} /> Volver
            </button>
          )}
        </div>

        <div className="generator-card">
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--primary)' }}>
            Datos del Pedido
          </h3>
          <div className="generator-form-grid">
            <div className="form-group">
              <label>{isAdmin ? 'Nombre del Cliente / Contacto' : 'Tu Nombre / Contacto'}</label>
              <input
                type="text"
                placeholder="Ej. Juan Pérez"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Nombre del Equipo</label>
              <input
                type="text"
                placeholder="Ej. Los Halcones FC"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
              />
            </div>
          </div>

          {!productId && (
            <div className="design-selector-block">
              <div className="design-mode-tabs">
                <button
                  type="button"
                  className={`design-tab ${designMode === 'custom' ? 'active' : ''}`}
                  onClick={() => setDesignMode('custom')}
                >
                  Escribir diseño deseado
                </button>
                <button
                  type="button"
                  className={`design-tab ${designMode === 'catalog' ? 'active' : ''}`}
                  onClick={() => setDesignMode('catalog')}
                >
                  Elegir del catálogo
                </button>
              </div>

              {designMode === 'custom' ? (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Diseño deseado (opcional)</label>
                  <input
                    type="text"
                    placeholder="Ej. Camiseta negra con líneas verde neón, cuello V, o diseño personalizado..."
                    value={customDesign}
                    onChange={(e) => setCustomDesign(e.target.value)}
                  />
                </div>
              ) : (
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Seleccionar diseño del catálogo</label>
                  <select
                    className="generator-select"
                    value={selectedCatalogId}
                    onChange={(e) => setSelectedCatalogId(e.target.value)}
                  >
                    <option value="">-- Selecciona un diseño (opcional) --</option>
                    {catalogProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.code ? `[${p.code}] ` : ''}{p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="generator-card">
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--primary)' }}>
            Jugadores ({players.length})
          </h3>

          <div className="generator-table-wrapper">
            <table className="generator-table">
              <thead>
                <tr>
                  <th style={{ width: '15%' }}>Talla</th>
                  <th style={{ width: '40%' }}>Nombre en Camiseta</th>
                  <th style={{ width: '15%' }}>Número</th>
                  <th style={{ width: '20%' }}>Short</th>
                  <th style={{ width: '10%' }}></th>
                </tr>
              </thead>
              <tbody>
                {players.map((player) => (
                  <tr
                    key={player.id}
                    className={activePlayerId === player.id ? 'active-row' : 'collapsed-row'}
                    onClick={() => {
                      if (activePlayerId !== player.id) setActivePlayerId(player.id);
                    }}
                  >
                    <td data-label="Talla">
                      <select
                        value={player.talla}
                        onChange={(e) => updatePlayer(player.id, 'talla', e.target.value)}
                      >
                        <option value="2">2</option>
                        <option value="4">4</option>
                        <option value="6">6</option>
                        <option value="8">8</option>
                        <option value="10">10</option>
                        <option value="12">12</option>
                        <option value="14">14</option>
                        <option value="16">16</option>
                        <option value="S">S</option>
                        <option value="M">M</option>
                        <option value="L">L</option>
                        <option value="XL">XL</option>
                        <option value="XXL">XXL</option>
                      </select>
                    </td>
                    <td data-label="Nombre">
                      <input
                        type="text"
                        placeholder="Nombre en Camiseta"
                        value={player.nombre}
                        onChange={(e) => updatePlayer(player.id, 'nombre', e.target.value)}
                      />
                    </td>
                    <td data-label="Número">
                      <input
                        type="text"
                        placeholder="Ej. 10"
                        value={player.numero}
                        onChange={(e) => updatePlayer(player.id, 'numero', e.target.value)}
                      />
                    </td>
                    <td data-label="Short">
                      <select
                        value={player.pantaloneta}
                        onChange={(e) => updatePlayer(player.id, 'pantaloneta', e.target.value)}
                      >
                        <option value="Sí">Sí</option>
                        <option value="No">No</option>
                      </select>
                    </td>
                    <td data-label="Acción">
                      <button className="btn-remove-row" onClick={() => removeRow(player.id)}>
                        <Trash2 size={18} /> <span style={{ fontSize: '0.8rem' }}>Quitar</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="table-toolbar" style={{ marginTop: '1.5rem', marginBottom: '0' }}>
            <button
              className="btn btn-solid-primary"
              style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
              onClick={addRow}
            >
              <Plus size={18} /> Agregar Fila
            </button>
            <button
              className="btn btn-outline"
              onClick={() => {
                if (window.confirm('¿Estás seguro de que deseas limpiar todos los datos ingresados?')) {
                  const first = createEmptyPlayer();
                  setPlayers([first]);
                  setActivePlayerId(first.id);
                }
              }}
            >
              Limpiar datos
            </button>
          </div>

          <div className="submit-section">
            <button
              className="btn btn-solid-primary"
              style={{
                display: 'flex',
                gap: '0.5rem',
                alignItems: 'center',
                fontSize: '1.1rem',
                padding: '1rem 2rem',
              }}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                isAdmin ? 'Guardando...' : 'Enviando...'
              ) : isAdmin ? (
                <>
                  <Save size={20} /> Guardar Lista
                </>
              ) : (
                <>
                  <Send size={20} /> Enviar Lista a ESMA
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (isAdmin) {
    return content;
  }

  return (
    <>
      <Navbar />
      {content}
    </>
  );
};

export default ListGenerator;
