// src/components/EditRubricaForm.js
import React, { useState, useEffect } from 'react';

const EditRubricaForm = ({ rubrica, onSave, onCancel }) => {
  const [formData, setFormData] = useState({ nombre: '', peso: '' });

  useEffect(() => {
    if (rubrica) {
      setFormData({ nombre: rubrica.nombre, peso: rubrica.peso });
    }
  }, [rubrica]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (typeof onSave === 'function') {
      onSave(rubrica.id, formData);
    } else {
      console.error("Error: la prop onSave no fue proporcionada al EditRubricaForm.");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label htmlFor="nombre" className="block text-gray-700 text-sm font-bold mb-2">Nombre de la Rúbrica</label>
        <input
          id="nombre"
          name="nombre"
          type="text"
          value={formData.nombre}
          onChange={handleChange}
          className="w-full p-2 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div className="mb-6">
        <label htmlFor="peso" className="block text-gray-700 text-sm font-bold mb-2">Peso (ej: 0.4 para 40%)</label>
        <input
          id="peso"
          name="peso"
          type="number"
          step="0.01"
          min="0.01"
          max="1"
          value={formData.peso}
          onChange={handleChange}
          className="w-full p-2 border rounded shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>
      <div className="flex justify-end pt-4 border-t">
        <button type="button" onClick={onCancel} className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded mr-2 transition-colors">
          Cancelar
        </button>
        <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition-colors">
          Guardar Cambios
        </button>
      </div>
    </form>
  );
};

export default EditRubricaForm;