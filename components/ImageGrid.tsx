import React from 'react';
import { GeneratedImage } from '../types';

interface ImageGridProps {
  images: GeneratedImage[];
  title?: string;
}

const ImageGrid: React.FC<ImageGridProps> = ({ images, title }) => {
  if (images.length === 0) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto">
      {title && <h2 className="text-3xl font-bold text-center mb-8 text-gray-100">{title}</h2>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
        {images.map((image, index) => (
          <div key={index} className="bg-gray-800 rounded-lg overflow-hidden shadow-lg transform hover:scale-105 transition-transform duration-300 group">
            <div className="aspect-w-1 aspect-h-1 w-full">
              <img 
                src={image.url} 
                alt={`Generated house from ${image.angle}`} 
                className="object-cover w-full h-full"
              />
            </div>
            <div className="p-4 bg-gray-800/50 backdrop-blur">
              <h3 className="font-semibold text-white text-center group-hover:text-indigo-400 transition-colors">{image.angle}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImageGrid;
