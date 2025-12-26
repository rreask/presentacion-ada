def lis_with_path_reconstruction(arr):
    n = len(arr)
    if n == 0: return [], 0
    
    dp = [1] * n
    
    prev = [-1] * n
    
 
    for i in range(1, n):
        for j in range(i):
            if arr[i] > arr[j]:
                if dp[j] + 1 > dp[i]:
                    dp[i] = dp[j] + 1
                    prev[i] = j #guardar el previo para reconstruir camino.
    
    max_len = 0
    end_index = -1
    
    for i in range(n):
        if dp[i] > max_len:
            max_len = dp[i]
            end_index = i
            
    #camino
    path = []
    curr = end_index
    
    
    while curr != -1:
        path.append(arr[curr]) # Guardamos el valor
        curr = prev[curr]      # Saltamos al antecesor
        
    path.reverse()
    
    return path, max_len

# --- PRUEBA ---
if __name__ == "__main__":
    # Ejemplo interesante
    sequence = [10, 1,3, 22, 9, 33, 21, 50, 41, 60]
    
    camino, longitud = lis_with_path_reconstruction(sequence)
    
    print(f"Secuencia original: {sequence}")
    print(f"Longitud LIS: {longitud}")
    print(f"Camino reconstruido: {camino}")