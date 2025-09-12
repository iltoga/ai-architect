import React, { useState, useCallback, useMemo } from 'react';
import { GeneratedImage, AppStep, Material } from './types';
import { VIEW_ANGLES } from './constants';
import { generateFloorPlan, updateFloorPlan, generate3DPhoto } from './services/geminiService';
import FileUpload from './components/FileUpload';
import ImageGrid from './components/ImageGrid';
import Spinner from './components/Spinner';
import CustomizationOptions from './components/CustomizationOptions';
import CameraCapture from './components/CameraCapture';

const App: React.FC = () => {
  const [sketchFile, setSketchFile] = useState<File | null>(null);
  const [sketchPreview, setSketchPreview] = useState<string | null>(null);
  const [additionalPrompt, setAdditionalPrompt] = useState<string>('');
  
  const [floorPlanImage, setFloorPlanImage] = useState<GeneratedImage | null>(null);
  const [floorPlanFile, setFloorPlanFile] = useState<File | null>(null);
  const [floorPlanAmendment, setFloorPlanAmendment] = useState<string>('');

  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<AppStep>('upload');
  const [inputMode, setInputMode] = useState<'upload' | 'camera'>('upload');

  // Customization options state
  const [buildingType, setBuildingType] = useState<string>('');
  const [otherBuildingType, setOtherBuildingType] = useState<string>('');
  const [buildingStyle, setBuildingStyle] = useState<string>('');
  const [otherBuildingStyle, setOtherBuildingStyle] = useState<string>('');
  const [roofType, setRoofType] = useState<string>('');
  const [otherRoofType, setOtherRoofType] = useState<string>('');
  const [light, setLight] = useState<string>('Day');
  const [area, setArea] = useState<string>('');
  const [renderingStyle, setRenderingStyle] = useState<string>('Photorealistic Rendering');
  const [materials, setMaterials] = useState<Material[]>([]);
  const [floorPlanRenderStyle, setFloorPlanRenderStyle] = useState<string>('all_floors_in_one');
  const [floorPlanSpecificFloor, setFloorPlanSpecificFloor] = useState<string>('');


  const detailedPrompt = useMemo(() => {
    const parts = [];
    if (buildingType) {
        parts.push(`Building Type: ${buildingType === 'other' ? otherBuildingType : buildingType}.`);
    }
    if (buildingStyle) {
        parts.push(`Architectural Style: ${buildingStyle === 'other' ? otherBuildingStyle : buildingStyle}.`);
    }
    if (roofType) {
        parts.push(`Roof Type: ${roofType === 'other' ? otherRoofType : roofType}.`);
    }
    if (light) {
        let lightDesc = `Lighting: ${light}.`;
        if (light.toLowerCase() === 'night') {
            lightDesc += ' The house and garden should be realistically illuminated from internal and external light sources.';
        }
        parts.push(lightDesc);
    }
    if (area) {
        parts.push(`Location/Environment: The house is located in/at ${area}. The surroundings should be photorealistic and contextually appropriate for this location (e.g., foliage, terrain, climate, neighboring styles).`);
    }
    if (renderingStyle) {
        parts.push(`Rendering Style: ${renderingStyle}.`);
    }
    if (materials.length > 0) {
      const materialStrings = materials.map(m => `${m.part}: ${m.material}`);
      parts.push(`Material Specifications: ${materialStrings.join(', ')}.`);
    }
    return parts.join(' ');
  }, [buildingType, otherBuildingType, buildingStyle, otherBuildingStyle, roofType, otherRoofType, light, area, renderingStyle, materials]);

  const floorPlanRenderPrompt = useMemo(() => {
    switch(floorPlanRenderStyle) {
        case 'section':
            return 'Render the floor plan as a cross-section of the entire building.';
        case 'single_floor':
            return `Render the floor plan for only one floor: ${floorPlanSpecificFloor || 'the ground floor'}.`;
        case 'all_floors_in_one':
        default:
            return 'Arrange all floor plans for all floors neatly into a single image.';
    }
  }, [floorPlanRenderStyle, floorPlanSpecificFloor]);


  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const base64UrlToFile = (dataUrl: string, filename: string): File => {
    const arr = dataUrl.split(',');
    if (arr.length < 2) throw new Error('Invalid Data URL');
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) throw new Error('Could not determine mime type from Data URL');
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const handleReset = () => {
    setSketchFile(null);
    setSketchPreview(null);
    setFloorPlanImage(null);
    setFloorPlanFile(null);
    setFloorPlanAmendment('');
    setGeneratedImages([]);
    setError(null);
    setIsLoading(false);
    setStep('upload');
    setInputMode('upload');
    // Reset fields
    setAdditionalPrompt('');
    setBuildingType('');
    setOtherBuildingType('');
    setBuildingStyle('');
    setOtherBuildingStyle('');
    setRoofType('');
    setOtherRoofType('');
    setLight('Day');
    setArea('');
    setRenderingStyle('Photorealistic Rendering');
    setMaterials([]);
    setFloorPlanRenderStyle('all_floors_in_one');
    setFloorPlanSpecificFloor('');
  }

  const handleUndoGeneration = () => {
    setError(null);
    setIsLoading(false);
    // This function now acts as a "step back" command.
    if (step === 'display_photos') {
      // From photo display, go back to floor plan review.
      setGeneratedImages([]);
      setStep('review_plans');
    } else if (step === 'review_plans') {
      // From floor plan review, go back to the initial upload screen.
      setFloorPlanImage(null);
      setFloorPlanFile(null);
      setStep('upload');
    }
  };


  const handleFileSelect = (file: File | null) => {
    if (file) {
      handleReset();
      setSketchFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setSketchPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setInputMode('upload');
    }
  };
  
  const handleGenerateFloorPlans = useCallback(async () => {
    if (!sketchFile) {
      setError("Please upload or capture a sketch first.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setStep('generating_plans');

    try {
      const base64Data = await fileToBase64(sketchFile);
      const fullPrompt = [additionalPrompt, detailedPrompt].filter(Boolean).join(' \n\n');
      const resultUrl = await generateFloorPlan(base64Data, sketchFile.type, fullPrompt, floorPlanRenderPrompt);
      
      setFloorPlanImage({ angle: 'Floor Plan', url: resultUrl });
      setFloorPlanFile(base64UrlToFile(resultUrl, 'floorplan.png'));
      setStep('review_plans');

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred while generating the floor plan.");
      setStep('upload');
    } finally {
      setIsLoading(false);
    }
  }, [sketchFile, additionalPrompt, detailedPrompt, floorPlanRenderPrompt]);
  
  const handleUpdateFloorPlan = useCallback(async () => {
    if (!sketchFile || !floorPlanFile || !floorPlanAmendment.trim()) {
      setError("Cannot update without a sketch, a floor plan, and amendment instructions.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setStep('generating_plans');

    try {
      const sketchBase64 = await fileToBase64(sketchFile);
      const floorPlanBase64 = await fileToBase64(floorPlanFile);

      const resultUrl = await updateFloorPlan(sketchBase64, sketchFile.type, floorPlanBase64, floorPlanFile.type, floorPlanAmendment);
      
      setFloorPlanImage({ angle: 'Floor Plan (Updated)', url: resultUrl });
      setFloorPlanFile(base64UrlToFile(resultUrl, 'floorplan_updated.png'));
      setFloorPlanAmendment(''); // Clear the amendment box
      setStep('review_plans');

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred while updating the floor plan.");
      setStep('review_plans'); // Go back to review on error
    } finally {
      setIsLoading(false);
    }
  }, [sketchFile, floorPlanFile, floorPlanAmendment]);


  const handleGenerate3DPhotos = useCallback(async () => {
    if (!sketchFile || !floorPlanFile) {
      setError("Missing sketch or floor plan data.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]); // Clear previous images before generating new ones
    setStep('generating_photos');

    try {
      const sketchBase64 = await fileToBase64(sketchFile);
      const floorPlanBase64 = await fileToBase64(floorPlanFile);
      const fullPrompt = [additionalPrompt, detailedPrompt].filter(Boolean).join(' \n\n');

      const imagePromises = VIEW_ANGLES.map(angle => 
        generate3DPhoto(sketchBase64, sketchFile.type, floorPlanBase64, floorPlanFile.type, angle, fullPrompt)
      );
      
      const results = await Promise.all(imagePromises);
      
      const newGeneratedImages = results.map((url, index) => ({
        angle: VIEW_ANGLES[index],
        url,
      }));

      setGeneratedImages(newGeneratedImages);
      setStep('display_photos');

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred while generating 3D photos.");
      // Revert to a stable state based on where the error occurred
      if (generatedImages.length > 0) {
        setStep('display_photos');
      } else {
        setStep('review_plans');
      }
    } finally {
      setIsLoading(false);
    }
  }, [sketchFile, floorPlanFile, additionalPrompt, detailedPrompt, generatedImages.length]);
  
  const isFormDisabled = isLoading || step === 'review_plans';

  const renderContent = () => {
    if (isLoading && step !== 'generating_photos') {
       return (
         <div className="text-center mt-12">
           <Spinner />
           <p className="mt-4 text-gray-300 text-lg">
             {step === 'generating_plans' && 'AI is drafting your floor plans...'}
           </p>
         </div>
       );
    }


    if (error) {
      return (
         <div className="max-w-4xl mx-auto bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center mt-8" role="alert">
           <strong className="font-bold">Error: </strong>
           <span className="block sm:inline">{error}</span>
         </div>
      );
    }

    switch(step) {
      case 'review_plans':
        return (
          <div className="mt-12">
            {floorPlanImage && <ImageGrid title="Review Generated Floor Plan" images={[floorPlanImage]} />}
            
            <div className="max-w-4xl mx-auto my-8 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 shadow-2xl shadow-indigo-500/10 border border-gray-700">
              <label htmlFor="amendment" className="block text-sm font-medium text-gray-300 mb-2">
                Need changes? Describe what you'd like to amend:
              </label>
              <textarea
                id="amendment"
                name="amendment"
                rows={3}
                className="w-full bg-gray-900/50 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="e.g., 'Make the kitchen larger by 10%', 'Add a window to the north wall of the master bedroom', 'add description to n.15 = deck'"
                value={floorPlanAmendment}
                onChange={(e) => setFloorPlanAmendment(e.target.value)}
                aria-label="Floor plan amendment instructions"
              />
              <div className="mt-4 text-right">
                 <button 
                    onClick={handleUpdateFloorPlan}
                    disabled={!floorPlanAmendment.trim()}
                    className="px-6 py-2 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors"
                 >
                    Update Floor Plan
                 </button>
              </div>
            </div>

            <div className="mt-8 flex flex-col md:flex-row justify-center gap-4">
              <button onClick={handleReset} className="px-8 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-500 transition-colors">
                Start Over
              </button>
              <button onClick={handleUndoGeneration} className="px-8 py-3 bg-yellow-600 text-white font-bold rounded-lg hover:bg-yellow-500 transition-colors">
                Edit Sketch & Settings
              </button>
              <button onClick={handleGenerate3DPhotos} className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-all duration-300 transform hover:scale-105">
                Confirm & Generate 3D Photos
              </button>
            </div>
          </div>
        );
      case 'display_photos':
        return (
           <div className="mt-12">
            <ImageGrid title="Final 3D Renders" images={generatedImages} />
            {isLoading && (
              <div className="text-center mt-12">
                <Spinner />
                <p className="mt-4 text-gray-300 text-lg">AI is rebuilding your 3D house with the new changes...</p>
              </div>
            )}
          </div>
        );
      case 'upload':
      default:
        if (!sketchFile && inputMode === 'upload' && !isLoading) {
          return (
             <div className="text-center text-gray-500 mt-16">
               <p>Upload or capture a sketch to get started!</p>
             </div>
          );
        }
        return null;
    }
  }


  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-600">
            AI House Architect
          </h1>
          <p className="mt-3 text-lg text-gray-300 max-w-2xl mx-auto">
            Transform your 2D building sketches into photorealistic 3D renders in two simple steps.
          </p>
        </header>

        {(step === 'upload' || step === 'review_plans' || step === 'display_photos') && (
        <div className="max-w-4xl mx-auto">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 shadow-2xl shadow-indigo-500/10 border border-gray-700">
            
            {step === 'upload' ? (
                <>
                <div className="flex justify-center mb-4 border-b border-gray-700">
                    <button
                        onClick={() => setInputMode('upload')}
                        className={`px-4 py-2 text-sm font-medium transition-colors ${inputMode === 'upload' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'}`}
                    >
                        Upload File
                    </button>
                    <button
                        onClick={() => setInputMode('camera')}
                        className={`px-4 py-2 text-sm font-medium transition-colors ${inputMode === 'camera' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'}`}
                    >
                        Use Camera
                    </button>
                </div>

                {inputMode === 'upload' ? (
                <FileUpload onFileSelect={handleFileSelect} sketchPreview={sketchPreview} />
                ) : (
                <CameraCapture onFileSelect={handleFileSelect} onClose={() => setInputMode('upload')} />
                )}
              </>
            ) : (
                sketchPreview && (
                    <div className="mb-4">
                        <h3 className="text-sm font-medium text-gray-300 mb-2 text-center">Original Sketch</h3>
                        <img src={sketchPreview} alt="Original sketch" className="rounded-lg object-contain max-h-64 mx-auto bg-gray-900/50 p-2 border border-gray-600" />
                    </div>
                )
            )}
            
            <div className="mt-6">
              <label htmlFor="details" className="block text-sm font-medium text-gray-300 mb-2">
                Describe your project (e.g., materials, style, environment):
              </label>
              <textarea
                id="details"
                name="details"
                rows={3}
                className="w-full bg-gray-900/50 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                placeholder="e.g., 'A modern house with cedar siding, large glass windows, and a flat roof, set in a forest environment.'"
                value={additionalPrompt}
                onChange={(e) => setAdditionalPrompt(e.target.value)}
                aria-label="Additional details for the house generation"
                disabled={isFormDisabled}
              />
            </div>
            
            <CustomizationOptions
              buildingType={buildingType}
              setBuildingType={setBuildingType}
              otherBuildingType={otherBuildingType}
              setOtherBuildingType={setOtherBuildingType}
              buildingStyle={buildingStyle}
              setBuildingStyle={setBuildingStyle}
              otherBuildingStyle={otherBuildingStyle}
              setOtherBuildingStyle={setOtherBuildingStyle}
              roofType={roofType}
              setRoofType={setRoofType}
              otherRoofType={otherRoofType}
              setOtherRoofType={setOtherRoofType}
              light={light}
              setLight={setLight}
              area={area}
              setArea={setArea}
              renderingStyle={renderingStyle}
              setRenderingStyle={setRenderingStyle}
              materials={materials}
              setMaterials={setMaterials}
              floorPlanRenderStyle={floorPlanRenderStyle}
              setFloorPlanRenderStyle={setFloorPlanRenderStyle}
              floorPlanSpecificFloor={floorPlanSpecificFloor}
              setFloorPlanSpecificFloor={setFloorPlanSpecificFloor}
              disabled={isFormDisabled}
            />

            {step === 'upload' && (
              <div className="mt-6 text-center">
                <button
                  onClick={handleGenerateFloorPlans}
                  disabled={isLoading || !sketchFile}
                  className="w-full md:w-auto px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500"
                >
                  {isLoading ? 'Generating...' : 'Generate Floor Plan'}
                </button>
              </div>
            )}
             {step === 'display_photos' && (
               <div className="mt-8 flex flex-col md:flex-row justify-center gap-4">
                  <button onClick={handleUndoGeneration} disabled={isLoading} className="px-8 py-3 bg-yellow-600 text-white font-bold rounded-lg hover:bg-yellow-500 disabled:bg-gray-500 transition-colors">
                    Review/Amend Floor Plan
                  </button>
                  <button onClick={handleReset} disabled={isLoading} className="px-8 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-500 disabled:bg-gray-500 transition-colors">
                    Create Another House
                  </button>
                  <button onClick={handleGenerate3DPhotos} disabled={isLoading} className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 disabled:bg-gray-500 transition-all duration-300 transform hover:scale-105">
                    Update 3D Renders
                  </button>
                </div>
             )}
          </div>
        </div>
        )}

        {renderContent()}

      </main>
    </div>
  );
};

export default App;