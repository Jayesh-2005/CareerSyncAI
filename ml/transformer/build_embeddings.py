import os
import json
import pickle
import numpy as np
from transformer_model import get_model

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CAREERS_JSON_PATH = os.path.join(BASE_DIR, 'careers.json')
EMBEDDINGS_PATH = os.path.join(BASE_DIR, '..', 'models', 'career_embeddings.pkl')

def load_careers():
    """
    Load careers from JSON file.
    
    Returns:
        List of career dictionaries
    
    Raises:
        FileNotFoundError: If careers.json does not exist
    """
    if not os.path.exists(CAREERS_JSON_PATH):
        raise FileNotFoundError(f"Careers file not found at: {CAREERS_JSON_PATH}")
    
    with open(CAREERS_JSON_PATH, 'r') as f:
        careers = json.load(f)
    
    return careers

def build_career_text(career):
    """
    Build a comprehensive text representation of a career for embedding.
    
    Args:
        career: Career dictionary
    
    Returns:
        String representation of the career
    """
    text_parts = [
        career['career_name'],
        career['description'],
        "Required skills: " + ", ".join(career['required_skills']),
        "Recommended certifications: " + ", ".join(career['recommended_certifications']),
        "Career roadmap: " + " -> ".join(career['career_roadmap']),
        "Suitable streams: " + ", ".join(career['suitable_streams']),
        "Related subjects: " + ", ".join(career['related_subjects'])
    ]
    
    return " ".join(text_parts)

def generate_embeddings():
    """
    Generate embeddings for all careers and save to disk.
    
    Returns:
        Dictionary with embeddings and metadata
    """
    # Load careers
    print("Loading careers from JSON...")
    careers = load_careers()
    print(f"Loaded {len(careers)} careers")
    
    # Get transformer model
    model = get_model()
    
    # Build text representations
    print("Building career text representations...")
    career_texts = []
    career_metadata = []
    
    for career in careers:
        career_text = build_career_text(career)
        career_texts.append(career_text)
        career_metadata.append({
            'career_name': career['career_name'],
            'description': career['description'],
            'required_skills': career['required_skills'],
            'recommended_certifications': career['recommended_certifications'],
            'career_roadmap': career['career_roadmap'],
            'suitable_streams': career['suitable_streams'],
            'related_subjects': career['related_subjects']
        })
    
    # Generate embeddings
    print("Generating embeddings...")
    embeddings = model.encode(career_texts)
    
    print(f"Embeddings shape: {embeddings.shape}")
    print(f"Embedding dimension: {model.get_embedding_dimension()}")
    
    # Prepare output dictionary
    output_data = {
        'embeddings': embeddings,
        'metadata': career_metadata,
        'embedding_dimension': model.get_embedding_dimension(),
        'num_careers': len(careers)
    }
    
    # Save to disk
    print(f"Saving embeddings to: {EMBEDDINGS_PATH}")
    os.makedirs(os.path.dirname(EMBEDDINGS_PATH), exist_ok=True)
    
    with open(EMBEDDINGS_PATH, 'wb') as f:
        pickle.dump(output_data, f)
    
    print("Embeddings saved successfully!")
    
    return output_data

if __name__ == '__main__':
    print("="*50)
    print("BUILDING CAREER EMBEDDINGS")
    print("="*50)
    
    try:
        result = generate_embeddings()
        
        print("\n" + "="*50)
        print("SUMMARY")
        print("="*50)
        print(f"Number of careers: {result['num_careers']}")
        print(f"Embedding dimension: {result['embedding_dimension']}")
        print(f"Embeddings shape: {result['embeddings'].shape}")
        print(f"Output file: {EMBEDDINGS_PATH}")
        print("\nBuild complete!")
        
    except FileNotFoundError as e:
        print(f"\nError: {e}")
    except Exception as e:
        print(f"\nUnexpected error: {e}")
