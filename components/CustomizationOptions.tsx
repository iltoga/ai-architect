import React, { useState } from 'react';
import { Material } from '../types';

const BUILDING_TYPES = [
  'Villa', 'Residential Building', 'Commercial Building', 'Industrial Building',
  'Public Building', 'Educational Building', 'Institutional Building', 
  'Assembly Building', 'Storage/Warehouse Building'
];

const BUILDING_STYLES = [
  'Modern', 'Minimalist', 'Contemporary', 'Art Deco', 'Beaux Arts', 'Cape Cod', 
  'Colonial Revival', 'Craftsman', 'Deconstructivism', 'Federal', 'Georgian', 
  'Gothic Revival', 'Greek Revival', 'International', 'Italianate', 'Mediterranean', 
  'Mid-Century Modern', 'Neoclassical', 'Parkitecture (Rustic)', 'Postmodern', 
  'Prairie School', 'Queen Anne', 'Renaissance Revival', 'Romanesque Revival', 
  'Second Empire', 'Tudor', 'Victorian'
];

const ROOF_TYPES = [
  'Gable', 'Hip', 'Flat', 'Shed', 'Mansard', 'Gambrel', 'Butterfly', 'Dome', 'Saltbox', 
  'Dutch Gable', 'Jerkinhead', 'Pyramid', 'Bonnet', 'Skillion', 'Curved', 'Saw-tooth', 
  'Intersecting', 'M-Shaped', 'Alan-alan (Bali)', 'Curved Bamboo', 'Traditional Balinese'
];

const LIGHT_OPTIONS = ['Day', 'Sunrise', 'Sunset', 'Night'];

const RENDERING_STYLES = [
  { name: 'Photorealistic Rendering', description: 'Aims to produce images that closely resemble real life, accurately depicting textures, lighting, and shadows.' },
  { name: 'Non-Photo-Realistic Rendering (NPR)', description: 'Creates images that don\'t aim for photorealism, often mimicking hand-drawn styles like sketches or watercolors.' },
  { name: 'Real-time Rendering', description: 'Processes images and scenes very quickly, allowing for immediate feedback, often used in video games and virtual reality.' },
  { name: 'Network Rendering', description: 'Distributes the rendering process across multiple computers (a "render farm") to reduce the time it takes to produce a final image.' },
  { name: 'Cloud Rendering', description: 'Utilizes remote servers to perform the rendering process, offering scalability and accessibility.' },
  { name: 'AI Styles', description: 'Uses artificial intelligence to apply artistic styles (like cartoons, sketches, or specific artist styles) to 3D renders.' },
  { name: 'Photo (Photography)', description: 'Creates actual photographs of the real subject or a physical model of it using a camera—i.e., image acquisition rather than computer rendering.' },
];

const FLOOR_PLAN_RENDER_STYLES = [
  { name: 'All Floors in One Image', value: 'all_floors_in_one' },
  { name: 'Building Cross-Section', value: 'section' },
  { name: 'Single Floor', value: 'single_floor' },
];


const baseInputClasses = "w-full bg-gray-900/50 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const selectClasses = `${baseInputClasses} px-3 py-2.5 appearance-none`;
const textInputClasses = `${baseInputClasses} p-3`;


interface DropdownProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: (string | {name: string, value: string})[];
  disabled: boolean;
  includeOther?: boolean;
}
const Dropdown: React.FC<DropdownProps> = ({ id, label, value, onChange, options, disabled, includeOther = true }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
    <select id={id} name={id} value={value} onChange={onChange} disabled={disabled} className={selectClasses} aria-label={label}>
      <option value="">{`Select ${label}...`}</option>
      {options.map(opt => {
        const val = typeof opt === 'string' ? opt : opt.value;
        const name = typeof opt === 'string' ? opt : opt.name;
        return <option key={val} value={val}>{name}</option>
      })}
      {includeOther && <option value="other">Other...</option>}
    </select>
  </div>
);

interface TextboxProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder: string;
  disabled: boolean;
  isTextArea?: boolean;
}
const Textbox: React.FC<TextboxProps> = ({ id, label, value, onChange, placeholder, disabled, isTextArea=false }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
    {isTextArea ? (
      <textarea 
        id={id} 
        name={id} 
        value={value} 
        onChange={onChange} 
        placeholder={placeholder} 
        disabled={disabled} 
        className={textInputClasses}
        rows={2}
        aria-label={label}
      />
    ) : (
      <input 
        type="text" 
        id={id} 
        name={id} 
        value={value} 
        onChange={onChange} 
        placeholder={placeholder} 
        disabled={disabled} 
        className={textInputClasses} 
        aria-label={label}
      />
    )}
  </div>
);


interface CustomizationOptionsProps {
  buildingType: string;
  otherBuildingType: string;
  buildingStyle: string;
  otherBuildingStyle: string;
  roofType: string;
  otherRoofType: string;
  light: string;
  area: string;
  renderingStyle: string;
  materials: Material[];
  floorPlanRenderStyle: string;
  floorPlanSpecificFloor: string;
  setBuildingType: (value: string) => void;
  setOtherBuildingType: (value: string) => void;
  setBuildingStyle: (value: string) => void;
  setOtherBuildingStyle: (value: string) => void;
  setRoofType: (value: string) => void;
  setOtherRoofType: (value: string) => void;
  setLight: (value: string) => void;
  setArea: (value: string) => void;
  setRenderingStyle: (value: string) => void;
  setMaterials: (materials: Material[]) => void;
  setFloorPlanRenderStyle: (value: string) => void;
  setFloorPlanSpecificFloor: (value: string) => void;
  disabled: boolean;
}

const CustomizationOptions: React.FC<CustomizationOptionsProps> = ({
  buildingType, setBuildingType, otherBuildingType, setOtherBuildingType,
  buildingStyle, setBuildingStyle, otherBuildingStyle, setOtherBuildingStyle,
  roofType, setRoofType, otherRoofType, setOtherRoofType,
  light, setLight,
  area, setArea,
  renderingStyle, setRenderingStyle,
  materials, setMaterials,
  floorPlanRenderStyle, setFloorPlanRenderStyle,
  floorPlanSpecificFloor, setFloorPlanSpecificFloor,
  disabled
}) => {
  const selectedRenderingStyle = RENDERING_STYLES.find(style => style.name === renderingStyle);
  const [currentPart, setCurrentPart] = useState('');
  const [currentMaterial, setCurrentMaterial] = useState('');

  const handleAddMaterial = () => {
    if (currentPart.trim() && currentMaterial.trim()) {
      setMaterials([...materials, { id: Date.now(), part: currentPart.trim(), material: currentMaterial.trim() }]);
      setCurrentPart('');
      setCurrentMaterial('');
    }
  };

  const handleRemoveMaterial = (id: number) => {
    setMaterials(materials.filter(m => m.id !== id));
  };

  return (
    <div className="border-t border-gray-700 mt-6 pt-6">
       <h3 className="text-lg font-semibold text-gray-200 mb-4">Fine-Tune Details (Optional)</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            <div>
                <Dropdown id="buildingType" label="Building Type" value={buildingType} onChange={e => setBuildingType(e.target.value)} options={BUILDING_TYPES} disabled={disabled} />
                {buildingType === 'other' && (
                <div className="mt-2">
                    <Textbox id="otherBuildingType" label="Specify Building Type" value={otherBuildingType} onChange={e => setOtherBuildingType(e.target.value)} placeholder="e.g., Log Cabin" disabled={disabled} />
                </div>
                )}
            </div>

            <div>
                <Dropdown id="buildingStyle" label="Building Style" value={buildingStyle} onChange={e => setBuildingStyle(e.target.value)} options={BUILDING_STYLES} disabled={disabled} />
                {buildingStyle === 'other' && (
                <div className="mt-2">
                    <Textbox id="otherBuildingStyle" label="Specify Building Style" value={otherBuildingStyle} onChange={e => setOtherBuildingStyle(e.target.value)} placeholder="e.g., Japanese Zen" disabled={disabled} />
                </div>
                )}
            </div>

            <div>
                <Dropdown id="roofType" label="Roof Type" value={roofType} onChange={e => setRoofType(e.target.value)} options={ROOF_TYPES} disabled={disabled} />
                {roofType === 'other' && (
                <div className="mt-2">
                    <Textbox id="otherRoofType" label="Specify Roof Type" value={otherRoofType} onChange={e => setOtherRoofType(e.target.value)} placeholder="e.g., Green Roof" disabled={disabled} />
                </div>
                )}
            </div>

            <div>
                <Dropdown id="light" label="Lighting" value={light} onChange={e => setLight(e.target.value)} options={LIGHT_OPTIONS} disabled={disabled} includeOther={false} />
            </div>

            <div className="md:col-span-2">
                <Dropdown 
                    id="renderingStyle" 
                    label="3D Rendering Style" 
                    value={renderingStyle} 
                    onChange={e => setRenderingStyle(e.target.value)} 
                    options={RENDERING_STYLES.map(s => ({name: s.name, value: s.name}))}
                    disabled={disabled} 
                    includeOther={false} 
                />
                {selectedRenderingStyle && (
                    <p className="mt-2 text-xs text-gray-400 px-1">
                        {selectedRenderingStyle.description}
                    </p>
                )}
            </div>

            <div className="md:col-span-2">
                <Textbox 
                    id="area" 
                    label="Area / Environment" 
                    value={area} 
                    onChange={e => setArea(e.target.value)} 
                    placeholder="e.g., 'Swiss Alps during winter', 'a beach in Bali', 'downtown Tokyo'" 
                    disabled={disabled}
                    isTextArea
                />
            </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-600/50">
            <h4 className="text-md font-semibold text-gray-300 mb-3">Floor Plan Rendering</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                    <Dropdown
                        id="floorPlanRenderStyle"
                        label="Render Style"
                        value={floorPlanRenderStyle}
                        onChange={e => setFloorPlanRenderStyle(e.target.value)}
                        options={FLOOR_PLAN_RENDER_STYLES.map(s => ({ name: s.name, value: s.value }))}
                        disabled={disabled}
                        includeOther={false}
                    />
                </div>
                {floorPlanRenderStyle === 'single_floor' && (
                    <div>
                        <Textbox 
                            id="floorPlanSpecificFloor" 
                            label="Specify Floor" 
                            value={floorPlanSpecificFloor} 
                            onChange={e => setFloorPlanSpecificFloor(e.target.value)} 
                            placeholder="e.g., 'Ground Floor', '2nd Floor'" 
                            disabled={disabled}
                        />
                    </div>
                )}
            </div>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-600/50">
            <h4 className="text-md font-semibold text-gray-300 mb-3">Material Specifications</h4>
            {materials.length > 0 && (
                <ul className="mb-4 space-y-2">
                    {materials.map(mat => (
                        <li key={mat.id} className="flex items-center justify-between bg-gray-900/70 p-2 rounded-md text-sm">
                            <span>
                                <span className="font-semibold text-indigo-400">{mat.part}:</span>
                                <span className="text-gray-300 ml-2">{mat.material}</span>
                            </span>
                            <button onClick={() => handleRemoveMaterial(mat.id)} disabled={disabled} className="text-red-400 hover:text-red-300 disabled:opacity-50" aria-label={`Remove ${mat.part} material`}>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 items-end">
                <div className="md:col-span-1">
                    <Textbox id="part" label="Building Part" value={currentPart} onChange={e => setCurrentPart(e.target.value)} placeholder="e.g., Walls, Roof" disabled={disabled} />
                </div>
                <div className="md:col-span-1">
                    <Textbox id="material" label="Material" value={currentMaterial} onChange={e => setCurrentMaterial(e.target.value)} placeholder="e.g., Red Brick, Slate" disabled={disabled} />
                </div>
                <div className="md:col-span-1 mt-4 md:mt-0">
                    <button onClick={handleAddMaterial} disabled={disabled || !currentPart.trim() || !currentMaterial.trim()} className="w-full px-4 py-2.5 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors">
                        Add Material
                    </button>
                </div>
            </div>
        </div>

    </div>
  );
};

export default CustomizationOptions;