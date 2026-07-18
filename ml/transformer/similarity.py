import os
import pickle
import numpy as np
import time
from sklearn.metrics.pairwise import cosine_similarity
from transformer_model import get_model

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
EMBEDDINGS_PATH = os.path.join(BASE_DIR, '..', 'models', 'career_embeddings.pkl')

def load_embeddings():
    """
    Load career embeddings from disk.
    
    Returns:
        Dictionary with embeddings and metadata
    
    Raises:
        FileNotFoundError: If embeddings file does not exist
    """
    if not os.path.exists(EMBEDDINGS_PATH):
        raise FileNotFoundError(
            f"Embeddings file not found at: {EMBEDDINGS_PATH}\n"
            f"Please run build_embeddings.py first to generate the embeddings."
        )
    
    with open(EMBEDDINGS_PATH, 'rb') as f:
        data = pickle.load(f)
    
    return data

def find_similar_careers(student_profile_text, top_k=5):
    """
    Find the most similar careers to a student's profile.
    
    Args:
        student_profile_text: Text description of student's interests, skills, and preferences
        top_k: Number of top similar careers to return
    
    Returns:
        List of dictionaries with career information and similarity scores
    """
    # Load embeddings
    print("Loading career embeddings...")
    embeddings_data = load_embeddings()
    
    career_embeddings = embeddings_data['embeddings']
    career_metadata = embeddings_data['metadata']
    
    print(f"Loaded {len(career_metadata)} careers")
    print(f"Embedding dimension: {embeddings_data['embedding_dimension']}")
    
    # Get transformer model
    model = get_model()
    
    # Generate embedding for student profile
    print("Generating student profile embedding...")
    student_embedding = model.encode(student_profile_text)
    
    # Reshape for cosine similarity
    student_embedding = student_embedding.reshape(1, -1)
    
    # Compute cosine similarity
    print("Computing cosine similarity...")
    similarities = cosine_similarity(student_embedding, career_embeddings)[0]
    
    # Get top k indices
    top_indices = np.argsort(similarities)[::-1][:top_k]
    
    # Prepare results
    results = []
    for idx in top_indices:
        similarity_score = float(similarities[idx])
        career_info = career_metadata[idx].copy()
        career_info['similarity_score'] = round(similarity_score, 4)
        results.append(career_info)
    
    return results

if __name__ == '__main__':
    print("="*50)
    print("CAREER SIMILARITY SEARCH")
    print("="*50)
    
    try:
        # Test with sample student profile
        sample_profile = "I enjoy Python programming, Artificial Intelligence, Machine Learning, Deep Learning, mathematics, logical reasoning, software development and solving challenging problems."
        
        print(f"\nStudent Profile:")
        print(f"  {sample_profile}")
        
        print("\n" + "-"*50)
        
        # Start timer
        start_time = time.time()
        
        # Find similar careers
        results = find_similar_careers(sample_profile, top_k=5)
        
        # End timer
        execution_time = time.time() - start_time
        
        print("\n" + "="*50)
        print("TOP 5 MATCHING CAREERS")
        print("="*50)
        
        for i, career in enumerate(results, 1):
            print(f"\n{i}. {career['career_name']}")
            print(f"   Similarity Score: {career['similarity_score']:.4f}")
            print(f"   Description: {career['description'][:120]}...")
            print(f"   Required Skills: {', '.join(career['required_skills'][:4])}...")
        
        print("\n" + "="*50)
        print("EXECUTION TIME")
        print("="*50)
        print(f"Total time: {execution_time:.4f} seconds")
        
    except FileNotFoundError as e:
        print(f"\nError: {e}")
        print("\nPlease run 'python build_embeddings.py' first to generate the embeddings.")
    except Exception as e:
        print(f"\nUnexpected error: {e}")
        import traceback
        traceback.print_exc()
